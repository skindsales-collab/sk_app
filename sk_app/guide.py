"""Hourly 'what to do now' card for each person."""

import frappe
from frappe.utils import now_datetime

from sk_app import claude, kpi, work
from sk_app.logic import OFF_CARD, guide_prompt, is_work_slot, parse_lines, rule_card


def app_user(user: str):
	profile = frappe.db.get_value("SK App User", {"user": user, "enabled": 1},
		["name", "user", "full_name", "home", "language", "workstation"], as_dict=True)
	# SK 9-Nov: a Machine Shifting person with a workstation does the site jobs (Santosh); the Machine Shifting screen
	# (Non-Cabin sales, built for the owner) is not his work, so his Home is the subcontractor one.
	if profile and profile.home == "Machine Shifting" and profile.workstation:
		profile.home = "Subcontractor"
	return profile


def make_card(user: str, use_claude: bool = True) -> dict:
	"""Build and save one guide card for the user. Claude writes it when available, else the rules do."""
	profile = app_user(user)
	if not profile:
		frappe.throw(frappe._("{0} is not set up as an SK App user").format(user))
	now = now_datetime()
	# DSI and the Day Report have their own tiles / bar at the bottom of Home (SK): never on the "What to do now" card
	items = [i for i in work.collect(user, profile.home) if i.kind not in OFF_CARD]
	text, top = rule_card(items, now, profile.language or "English")
	source = "Rules"
	if use_claude and items:
		kpis = [k for k in kpi.scorecard(user)["kpis"] if k["live"]]
		claude_text = claude.guide_text(guide_prompt(profile.full_name or user, profile.language or "English", now, items, kpis))
		if claude_text:
			text, source = claude_text, "Claude"
	# 1-Dec (live: hourly "guide card failed"): a task pointing at a record that no longer exists gives a card without a link
	linked = bool(top and top.name and top.doctype and frappe.db.exists(top.doctype, top.name))
	card = frappe.get_doc({
		"doctype": "SK Guide Card",
		"user": user,
		"slot_start": now,
		"minutes": top.minutes if top else 15,
		"card_text": text,
		"source": source,
		"reference_doctype": top.doctype if linked else None,
		"reference_name": top.name if linked else None,
	}).insert(ignore_permissions=True)
	return card.as_dict()


def hourly():
	"""Scheduler: one card per enabled SK App user during working hours (no cards in lunch, nights or Sundays)."""
	settings = frappe.get_cached_doc("SK App Settings")
	if not settings.guide_enabled:
		return
	days = parse_lines((settings.working_days or "").replace(",", "\n"))
	if not is_work_slot(now_datetime(), settings.work_start, settings.work_end, settings.lunch_start, settings.lunch_end, days):
		return
	for user in frappe.get_all("SK App User", filters={"enabled": 1}, pluck="user"):
		try:
			make_card(user)
			frappe.db.commit()
		except Exception:
			frappe.db.rollback()
			frappe.log_error(f"SK App guide card failed for {user}")  # the traceback is kept (before: only "SK App Guide")
