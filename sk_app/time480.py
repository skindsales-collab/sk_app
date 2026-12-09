"""480-minute day (SK approved all steps 8-Dec-2026).

Every hour from 9 AM to 8 PM (and a final run at 11:15 PM) each active SK App user linked to an Employee gets one
SK Day Minutes record for the day, counted only from ERPNext (nobody types minutes): records they made, submitted or
moved a step (Version, CRM status log), calls with real talk time (CRM Call Log), job card time logs, desk answers
(Comment), Work Book entries by type, training lessons, DSI and the Day Report. Each record counts once per activity
per day, at the standard minutes SK keeps in SK Std Minutes; the day is capped at 480.

At 8:30 AM the app fills each person's plan with 420 minutes of pending work (time_rules.fill_plan); items tick
themselves when their record is saved or closed, leftovers move to tomorrow, items 2 days late show to the manager,
who can move an item to another person in one tap. Score = 40% engagement + 30% plan + 30% month target.
Free only: nothing leaves ERPNext. No salary anywhere.
"""

import json

import frappe
from frappe import _
from frappe.utils import add_days, cint, flt, get_datetime, getdate, now_datetime, nowdate

from sk_app import time_rules as R

DT = "SK Day Minutes"
STD = "SK Std Minutes"
NOON_MARK = "[Under 120 min by noon]"
AI_PREFIX = "t480"


# ---------- setup ----------

def ensure_std_minutes() -> int:
	"""after_migrate: add the seed rows that are missing (SK's own edits are never overwritten)."""
	if not frappe.db.exists("DocType", STD):
		return 0
	made = 0
	for key, role, en, mr, src, rule, mins, cap, match in R.SEED:
		if frappe.db.exists(STD, key):
			continue
		frappe.get_doc({"doctype": STD, "activity_key": key, "role": role, "label_en": en, "label_mr": mr,
			"source_doctype": src if frappe.db.exists("DocType", src) else None, "rule": rule, "minutes": mins,
			"max_per_day": cap, "match_value": match, "active": 1}).insert(ignore_permissions=True)
		made += 1
	return made


def std() -> dict:
	"""{activity_key: row} of the active standard minutes (the seed when the table is not there yet)."""
	if frappe.flags.get("sk_std_minutes") is not None:
		return frappe.flags.sk_std_minutes
	out = {}
	if frappe.db.exists("DocType", STD) and frappe.db.count(STD):
		for r in frappe.get_all(STD, filters={"active": 1}, fields=["activity_key", "role", "label_en", "label_mr", "source_doctype",
				"rule", "minutes", "max_per_day", "match_value"]):
			out[r.activity_key] = dict(r)
	else:
		for key, role, en, mr, src, rule, mins, cap, match in R.SEED:
			out[key] = {"activity_key": key, "role": role, "label_en": en, "label_mr": mr, "source_doctype": src, "rule": rule,
				"minutes": mins, "max_per_day": cap, "match_value": match}
	frappe.flags.sk_std_minutes = out
	return out


def _has(dt: str) -> bool:
	return bool(dt) and bool(frappe.db.exists("DocType", dt))


def _span(day) -> list:
	return ["between", [f"{day} 00:00:00", f"{day} 23:59:59"]]


def _ev(key, doctype, name, at, **kw) -> dict:
	return {"key": key, "doctype": doctype, "name": name, "at": str(at or ""), **kw}


# ---------- the day's events, from ERPNext only ----------

def _calls(user, day) -> list[dict]:
	if not _has("CRM Call Log"):
		return []
	out = []
	for r in frappe.get_all("CRM Call Log", filters={"creation": _span(day)}, or_filters={"caller": user, "receiver": user},
			fields=["name", "status", "duration", "start_time", "creation", "reference_doctype", "reference_docname"], limit=0):
		secs = cint(r.duration)
		ref = (r.reference_doctype, r.reference_docname)
		if r.status == "Completed" and secs > 0:
			out.append(_ev("call_connected", "CRM Call Log", r.name, r.start_time or r.creation, seconds=secs, ref=ref))
		else:
			out.append(_ev("call_missed", "CRM Call Log", r.name, r.start_time or r.creation, ref=ref))
	return out


def _versions(user, day) -> list:
	rows = frappe.get_all("Version", filters={"owner": user, "creation": _span(day)}, fields=["ref_doctype", "docname", "data", "creation"], limit=0)
	out = []
	for r in rows:
		try:
			data = json.loads(r.data or "{}")
		except ValueError:
			continue
		out.append((r.ref_doctype, r.docname, {c[0]: c[2] for c in data.get("changed") or [] if len(c) >= 3}, r.creation))
	return out


def _by_rule(user, day, key, s, versions) -> list[dict]:
	dt, rule, match = s.get("source_doctype"), s.get("rule"), (s.get("match_value") or "").strip()
	if not _has(dt):
		return []
	meta = frappe.get_meta(dt)
	out = []
	if rule == "create":
		filters = {"owner": user, "creation": _span(day)}
		if meta.is_submittable:
			filters["docstatus"] = ["<", 2]
		if dt == "Quotation":
			filters["amended_from"] = ["is", "set"] if match == "amended" else ["is", "not set"]
		refs = [f for f in ("reference_doctype", "reference_docname") if meta.has_field(f)]
		for r in frappe.get_all(dt, filters=filters, fields=["name", "creation"] + refs, limit=0):
			out.append(_ev(key, dt, r.name, r.creation, ref=(r.reference_doctype, r.reference_docname) if len(refs) == 2 else None))
	elif rule == "submit":
		for r in frappe.get_all(dt, filters={"docstatus": 1, "modified_by": user, "modified": _span(day)}, fields=["name", "modified"], limit=0):
			out.append(_ev(key, dt, r.name, r.modified))
		for vdt, name, changed, at in versions:
			if vdt == dt and changed.get("docstatus") == 1:
				out.append(_ev(key, dt, name, at))
	elif rule == "status change":
		for vdt, name, changed, at in versions:
			if vdt == dt and "status" in changed and (not match or changed["status"] == match):
				out.append(_ev(key, dt, name, at))
		if dt in ("CRM Lead", "CRM Deal") and _has("CRM Status Change Log"):
			# Frappe CRM writes a log row each time the status moves (the first row is the record's birth)
			for r in frappe.get_all("CRM Status Change Log", filters={"parenttype": dt, "log_owner": user, "creation": _span(day), "idx": [">", 1]},
					fields=["parent", "from", "creation"], limit=0):
				if not match or r.get("from") == match:
					out.append(_ev(key, dt, r.parent, r.creation))
	elif rule == "per line":
		if dt == "Bank Transaction":
			for r in frappe.get_all(dt, filters={"status": match or "Reconciled", "modified_by": user, "modified": _span(day)}, fields=["name", "modified"], limit=0):
				out.append(_ev(key, dt, r.name, r.modified))
		else:
			child = next((f.options for f in meta.fields if f.fieldtype == "Table" and f.fieldname == "items"), None)
			for r in frappe.get_all(dt, filters={"docstatus": 1, "modified_by": user, "modified": _span(day)}, fields=["name", "modified"], limit=0):
				lines = frappe.db.count(child, {"parent": r.name, "parenttype": dt}) if child else 1
				out.append(_ev(key, dt, r.name, r.modified, lines=lines))
	return out


def _job_cards(user, employee, day) -> list[dict]:
	if not employee or not _has("Job Card Time Log"):
		return []
	out = []
	for r in frappe.get_all("Job Card Time Log", filters={"employee": employee, "parenttype": "Job Card", "from_time": _span(day)},
			fields=["name", "parent", "time_in_mins", "from_time"], limit=0):
		out.append(_ev("job_card", "Job Card Time Log", r.name, r.from_time, minutes=flt(r.time_in_mins), ref=("Job Card", r.parent)))
	return out


def _desk(user, day) -> list[dict]:
	out = []
	for r in frappe.get_all("Comment", filters={"owner": user, "comment_type": "Comment", "reference_doctype": "Issue", "creation": _span(day)},
			fields=["name", "content", "creation", "reference_name"], limit=0):
		text = frappe.utils.strip_html(r.content or "")
		out.append(_ev("desk_short" if R.is_short_reply(text) else "desk_answer", "Issue", r.reference_name, r.creation))
	return out


def _work_book(user, day) -> list[dict]:
	types = {}
	for key, s in std().items():
		if s.get("rule") == "work book type" and s.get("match_value"):
			types[s["match_value"]] = key
	has_type = frappe.get_meta("SK Work Log").has_field("work_type")
	out = []
	for r in frappe.get_all("SK Work Log", filters={"user": user, "date": day, "entry_type": ["!=", "Problem"]},
			fields=["name", "creation", "photo"] + (["work_type"] if has_type else []), limit=0):
		wt = r.get("work_type") or ""
		key = types.get(wt) or "work_book"
		if key == "visit" and not r.photo:  # SK: a visit counts 120 only with the GPS photo
			key = "work_book"
		out.append(_ev(key, "SK Work Log", r.name, r.creation, photo=bool(r.photo)))
	return out


def _training(user, day) -> list[dict]:
	if not _has("SK Training Done"):
		return []
	out = []
	for r in frappe.get_all("SK Training Done", filters={"user": user, "completed_on": _span(day)}, fields=["name", "lesson", "completed_on"], limit=0):
		mins = cint(frappe.db.get_value("SK Training Lesson", r.lesson, "minutes")) if r.lesson else 0
		out.append(_ev("training", "SK Training Done", r.name, r.completed_on, minutes=mins or 10))
	return out


def _own_logs(user, day) -> list[dict]:
	out = []
	if _has("SK DSI Entry"):
		for r in frappe.get_all("SK DSI Entry", filters={"user": user, "date": day}, fields=["name", "creation"], limit=0):
			out.append(_ev("dsi", "SK DSI Entry", r.name, r.creation))
	if _has("SK Day Report"):
		for r in frappe.get_all("SK Day Report", filters={"user": user, "date": day, "owner": user}, fields=["name", "creation"], limit=0):
			out.append(_ev("day_report", "SK Day Report", r.name, r.creation))
	return out


SPECIAL = {"call_connected", "call_missed", "job_card", "desk_answer", "desk_short", "training", "dsi", "day_report"}


def events(user: str, day, employee: str | None = None) -> list[dict]:
	"""Everything the person did in ERPNext on the day, one event per record and activity."""
	day = getdate(day)
	versions = _versions(user, day)
	out = []
	parts = [lambda: _calls(user, day), lambda: _job_cards(user, employee, day), lambda: _desk(user, day),
		lambda: _work_book(user, day), lambda: _training(user, day), lambda: _own_logs(user, day)]
	for key, s in std().items():
		if key in SPECIAL or s.get("rule") == "work book type":
			continue
		parts.append(lambda key=key, s=s: _by_rule(user, day, key, s, versions))
	for fn in parts:
		try:
			out += fn()
		except Exception:
			frappe.log_error(f"SK 480 minutes: a source failed for {user} {day}")
	return out


# ---------- people ----------

def people() -> list[dict]:
	"""Enabled SK App users whose Employee is Active and whose user is enabled (SK: the 480 day is for staff, not
	suppliers; SK 8-Dec live: Aarti's Employee is 'Left', so she is out everywhere)."""
	status = {r.name: r.status for r in frappe.get_all("Employee", fields=["name", "status"])}
	by_user = {r.user_id: r.name for r in frappe.get_all("Employee", filters={"status": "Active", "user_id": ["is", "set"]}, fields=["name", "user_id"])}
	enabled = set(frappe.get_all("User", filters={"enabled": 1}, pluck="name"))
	out = []
	for p in frappe.get_all("SK App User", filters={"enabled": 1}, fields=["user", "full_name", "employee", "home", "manager"], order_by="full_name asc"):
		emp = p.employee if status.get(p.employee) == "Active" else by_user.get(p.user)
		if emp and R.is_counted(status.get(emp), p.user in enabled, True, p.user):
			out.append({**p, "employee": emp})
	return out


def counted_users() -> set:
	return {p["user"] for p in people()}


def drop_not_counted(day=None) -> int:
	"""Rows of people no longer counted (Employee Left, user or app login disabled) are removed for the day."""
	day = getdate(day or nowdate())
	keep = counted_users()
	gone = [r.name for r in frappe.get_all(DT, filters={"date": day}, fields=["name", "user"]) if r.user not in keep]
	for name in gone:
		frappe.delete_doc(DT, name, ignore_permissions=True, force=True)
	return len(gone)


def _thumbs(employee, day) -> tuple:
	if not employee or not _has("Employee Checkin"):
		return None, None
	r = frappe.db.sql("select min(time), max(time) from `tabEmployee Checkin` where employee=%s and time between %s and %s",
		(employee, f"{day} 00:00:00", f"{day} 23:59:59"))
	return (r[0][0], r[0][1]) if r else (None, None)


def _functions(user) -> list[str]:
	from sk_app.logins import profile_functions

	return profile_functions(user) or []


def _target_pct(user, day) -> float | None:
	"""Month target from SK KPI Target (None when the person has no target set)."""
	if not frappe.db.exists("SK KPI Target", {"user": user, "active": 1}):
		return None
	from sk_app import kpi

	try:
		return flt(kpi.scorecard(user, day)["total_score"])
	except Exception:
		return None


# ---------- compute one person-day ----------

def _find(user, day) -> str | None:
	return frappe.db.get_value(DT, {"user": user, "date": getdate(day)}, "name")


def compute(user: str, day=None, save: bool = True, person: dict | None = None) -> dict:
	"""Count the person's day and save it (one SK Day Minutes per person per date)."""
	day = getdate(day or nowdate())
	person = person or next((p for p in people() if p["user"] == user), None) or {"user": user, "full_name": user, "employee": None, "home": None}
	evs = events(user, day, person.get("employee"))
	rows, total = R.day_rows(evs, std())
	times = sorted(e["at"] for e in evs if e.get("at"))
	tin, tout = _thumbs(person.get("employee"), day)
	name = _find(user, day)
	doc = frappe.get_doc(DT, name) if name else frappe.new_doc(DT)
	# a plan item ticks when its record was worked on today: the record itself, or a call / note / task / time log on it
	done_refs = {(e.get("doctype"), e.get("name")) for e in evs} | {tuple(e["ref"]) for e in evs if e.get("ref")}
	for it in doc.get("plan_items") or []:
		if not it.done and not it.moved_to and it.ref_doctype and it.ref_name and ((it.ref_doctype, it.ref_name) in done_refs or _closed(it.ref_doctype, it.ref_name)):
			it.done = 1
	plan = [it for it in doc.get("plan_items") or [] if not it.moved_to]
	plan_done = sum(1 for it in plan if it.done)
	target = _target_pct(user, day)
	sc = R.score(total, len(plan), plan_done, target)
	doc.update({"user": user, "person_name": person.get("full_name") or user, "employee": person.get("employee"), "function": person.get("home"),
		"date": day, "thumb_in": tin, "thumb_out": tout, "first_action": times[0] if times else None, "last_action": times[-1] if times else None,
		"minutes_engaged": total, "engagement_pct": R.engagement_pct(total), "target_pct": target or 0, "score": sc,
		"plan_total": len(plan), "plan_done": plan_done})
	doc.set("rows", [{"activity": r["activity"], "label": r["label_en"], "count": r["count"], "minutes": r["minutes"], "example": r["example"]} for r in rows])
	if save:
		doc.flags.ignore_permissions = True
		doc.save() if name else doc.insert()
	return {"name": doc.name, "minutes": total, "score": sc, "rows": rows, "target_pct": target}


def _closed(doctype, name) -> bool:
	"""A plan item's record that is gone, cancelled, submitted from draft or closed counts as done."""
	if not frappe.db.exists(doctype, name):
		return True
	meta = frappe.get_meta(doctype)
	fields = ["docstatus"] + (["status"] if meta.has_field("status") else [])
	v = frappe.db.get_value(doctype, name, fields, as_dict=True) or {}
	status = str(v.get("status") or "")
	if doctype in ("ToDo",):
		return status in ("Closed", "Cancelled")
	if doctype == "Task":
		return status in ("Completed", "Cancelled")
	if doctype == "CRM Task":
		return status in ("Done", "Canceled")
	if meta.is_submittable and doctype not in ("Quotation", "Purchase Order", "Sales Order"):
		return cint(v.get("docstatus")) != 0
	return status in ("Closed", "Completed", "Cancelled", "Lost", "Won", "Junk Lead", "Deal Loss", "Ordered", "Received", "Resolved", "Converted")


def hourly(now=None):
	"""Scheduler (hourly): 9 AM - 8 PM count everybody's day; at 12 noon the under-120 nudge."""
	now = get_datetime(now or now_datetime())
	if not (9 <= now.hour <= 20) or not frappe.db.exists("DocType", DT):
		return
	run(now.date())
	if now.hour == 12:
		noon(now)


def final():
	"""Scheduler 11:15 PM: the day's last count, then the AI notes on the records."""
	if frappe.db.exists("DocType", DT):
		run(getdate())
		save_actions(getdate())


def run(day=None) -> dict:
	day = getdate(day or nowdate())
	frappe.flags.sk_std_minutes = None
	done = failed = 0
	try:
		drop_not_counted(day)
		frappe.db.commit()
	except Exception:
		frappe.db.rollback()
		frappe.log_error(f"SK 480 drop rows {day}")
	for p in people():
		try:
			compute(p["user"], day, person=p)
			frappe.db.commit()
			done += 1
		except Exception:
			frappe.db.rollback()
			failed += 1
			frappe.log_error(f"SK 480 minutes {p['user']} {day}")
	return {"day": str(day), "people": done, "failed": failed}


def backfill(start="2026-11-30", end="2026-12-07") -> list[dict]:
	"""Once: count the days from start to end for everybody (SK 8-Dec: 30-Nov .. 7-Dec)."""
	out, day = [], getdate(start)
	while day <= getdate(end):
		out.append(run(day))
		day = add_days(day, 1)
	return out


# ---------- the morning plan (step 2) ----------

def _wi_to_plan(i, today) -> dict:
	"""A My Day work item as a plan item with its standard minutes."""
	s = std()
	mins = {"lead_new": 5, "lead_followup": 5, "deal": flt((s.get("deal_stage") or {}).get("minutes")) or 10,
		"quote": flt((s.get("quotation_rev") or {}).get("minutes")) or 15, "crm_task": 5, "send_file": 5,
		"dsi": flt((s.get("dsi") or {}).get("minutes")) or 15, "day_report": 5}.get(i.kind, i.minutes or 15)
	due = str(i.due)[:10] if i.due else ""
	value = flt((i.extra or {}).get("value"))
	created = (i.extra or {}).get("created")
	age = (getdate(today) - getdate(str(created)[:10])).days if created else 0
	return {"key": f"{i.kind}:{i.doctype}:{i.name}", "title": i.title, "doctype": i.doctype or "", "name": i.name or "", "minutes": int(mins),
		"overdue": bool(i.due and str(i.due)[:10] < str(today)), "due": due, "value": value, "age": age}


def _q(fn, default=None):
	try:
		return fn()
	except Exception:
		frappe.log_error("SK 480 plan source")
		return default if default is not None else []


def _role_items(user, functions, today) -> list[dict]:
	"""The role lists of SK's 8-Dec plan, read from ERPNext."""
	s = std()

	def m(key, d):
		return int(flt((s.get(key) or {}).get("minutes")) or d)

	out = []
	roles = R.roles_of(functions)

	def add(rows, key, title, doctype, minutes, due_field=None, value_field=None):
		for r in rows:
			due = str(r.get(due_field) or "")[:10] if due_field else ""
			out.append({"key": f"{key}:{doctype}:{r.name}", "title": title(r), "doctype": doctype, "name": r.name, "minutes": minutes,
				"overdue": bool(due and due < str(today)), "due": due, "value": flt(r.get(value_field)) if value_field else 0,
				"age": (getdate(today) - getdate(r.creation)).days if r.get("creation") else 0})

	if "Sales" in roles:
		# hot deals = Negotiations; cold-call list as one block of 20 calls
		if _has("CRM Deal"):
			add(_q(lambda: frappe.get_all("CRM Deal", filters={"deal_owner": user, "status": ["like", "%egotiation%"]},
				fields=["name", "organization", "deal_value", "expected_closure_date", "creation"], limit=20)),
				"hot", lambda r: f"🔥 {r.organization or r.name}", "CRM Deal", m("deal_stage", 10), "expected_closure_date", "deal_value")
		from sk_app import cold_calls

		cold = _q(lambda: cold_calls.cold_list(user))
		fresh = [c for c in cold if not c.get("calls")][:20]
		if fresh:
			out.append({"key": f"cold:{today}", "title": f"🧊 Cold calls: {len(fresh)} from your list", "doctype": "", "name": "",
				"minutes": len(fresh) * m("cold_call", 3), "overdue": False, "due": "", "value": 0, "age": 0})
	if "Purchase" in roles or "Machine Shifting" in functions:
		add(_q(lambda: frappe.get_all("Purchase Order", filters={"owner": user, "docstatus": 1, "status": ["in", ["To Receive and Bill", "To Receive"]]},
			fields=["name", "supplier", "schedule_date", "grand_total", "creation"], limit=20)),
			"po", lambda r: f"PO {r.name} · {r.supplier}", "Purchase Order", m("supplier_call", 5), "schedule_date", "grand_total")
		add(_q(lambda: frappe.get_all("Material Request", filters={"docstatus": 1, "status": ["in", ["Pending", "Partially Ordered"]], "material_request_type": "Purchase"},
			fields=["name", "schedule_date", "creation"], limit=20)), "mr", lambda r: f"Order MR {r.name}", "Material Request", m("purchase_order", 20), "schedule_date")
	if "Accounts" in roles:
		add(_q(lambda: frappe.get_all("Sales Order", filters={"docstatus": 1, "status": ["in", ["To Bill", "To Deliver and Bill"]]},
			fields=["name", "customer", "delivery_date", "base_net_total", "creation"], limit=20)),
			"bill", lambda r: f"Raise invoice · {r.customer} ({r.name})", "Sales Order", m("sales_invoice", 15), "delivery_date", "base_net_total")
		add(_q(lambda: frappe.get_all("Sales Invoice", filters={"docstatus": 1, "outstanding_amount": [">", 0], "due_date": ["<", today]},
			fields=["name", "customer", "due_date", "outstanding_amount", "creation"], order_by="due_date asc", limit=15)),
			"collect", lambda r: f"Payment follow-up · {r.customer} ({r.name})", "Sales Invoice", m("payment_entry", 8), "due_date", "outstanding_amount")
		n = _q(lambda: frappe.db.count("Bank Transaction", {"docstatus": 1, "status": "Unreconciled"}), 0) if _has("Bank Transaction") else 0
		if n:
			out.append({"key": f"bank:{today}", "title": f"🏦 Match {min(n, 60)} bank lines", "doctype": "", "name": "", "minutes": min(n, 60) * m("bank_match", 1),
				"overdue": False, "due": "", "value": 0, "age": 0})
	if "Store" in roles:
		add(_q(lambda: frappe.get_all("Purchase Order", filters={"docstatus": 1, "status": ["in", ["To Receive and Bill", "To Receive"]], "schedule_date": ["<=", today]},
			fields=["name", "supplier", "schedule_date", "grand_total", "creation"], limit=15)),
			"receive", lambda r: f"Receive PO {r.name} · {r.supplier}", "Purchase Order", m("purchase_receipt", 15), "schedule_date", "grand_total")
		add(_q(lambda: frappe.get_all("Material Request", filters={"docstatus": 1, "status": ["in", ["Pending", "Partially Received"]], "material_request_type": "Material Issue"},
			fields=["name", "schedule_date", "creation"], limit=15)), "issue", lambda r: f"Issue MR {r.name}", "Material Request", m("stock_entry", 10), "schedule_date")
	if "Production" in roles:
		ws = frappe.db.get_value("SK App User", {"user": user}, "workstation")
		jf = {"docstatus": 0, "status": ["not in", ["Completed", "Cancelled"]]}
		if "Subcontractor" in functions and ws:
			jf["workstation"] = ws
		elif "Production" not in functions:
			jf = None
		if jf:
			add(_q(lambda: frappe.get_all("Job Card", filters=jf, fields=["name", "operation", "sk_cabin", "expected_end_date", "time_required", "creation"]
				if frappe.get_meta("Job Card").has_field("sk_cabin") else ["name", "operation", "expected_end_date", "time_required", "creation"],
				order_by="expected_end_date asc", limit=20)),
				"jc", lambda r: f"Job card {r.name} · {r.get('sk_cabin') or ''} {r.operation or ''}".strip(), "Job Card", 60, "expected_end_date")
		if "Production" in functions and _has("Quality Inspection"):
			add(_q(lambda: frappe.get_all("Quality Inspection", filters={"docstatus": 0}, fields=["name", "reference_name", "creation"], limit=10)),
				"qc", lambda r: f"QC {r.name} · {r.reference_name or ''}", "Quality Inspection", m("quality_inspection", 15))
	if "HR" in roles:
		add(_q(lambda: frappe.get_all("Issue", filters={"status": ["in", ["Open", "Replied"]]}, fields=["name", "subject", "creation"], limit=15)),
			"desk", lambda r: f"Desk: {r.subject or r.name}", "Issue", m("desk_answer", 10))
		if _has("Job Applicant"):
			add(_q(lambda: frappe.get_all("Job Applicant", filters={"status": "Open"}, fields=["name", "applicant_name", "creation"], limit=10)),
				"hire", lambda r: f"Applicant {r.applicant_name or r.name}", "Job Applicant", m("job_applicant", 15))
		have = set(frappe.get_all("SK App User", pluck="employee"))
		missing = [e for e in _q(lambda: frappe.get_all("Employee", filters={"status": "Active"}, fields=["name", "employee_name", "creation"])) if e.name not in have]
		add(missing[:5], "appuser", lambda r: f"App login for {r.employee_name}", "Employee", m("app_user_setup", 10))
	return out


def pending_items(user: str, functions: list[str], today) -> list[dict]:
	from sk_app import work

	items = [_wi_to_plan(i, today) for i in _q(lambda: work.collect(user, functions[0] if functions else ""))]
	# SK 9-Dec: a ToDo nobody gave (the scheduler made it) is a reminder; repeating ones become one plan line
	todos = [i["name"] for i in items if i["doctype"] == "ToDo" and i["name"]]
	system = set(frappe.get_all("ToDo", filters={"name": ["in", todos], "assigned_by": ["in", ["", "Administrator"]]}, pluck="name")) if todos else set()
	system |= set(frappe.get_all("ToDo", filters={"name": ["in", todos], "assigned_by": ["is", "not set"]}, pluck="name")) if todos else set()
	for i in items:
		i["system"] = i["doctype"] == "ToDo" and i["name"] in system
	return items + _role_items(user, functions, today)


def tidy_alerts(user: str) -> int:
	"""SK 9-Dec housekeeping: when the scheduler made a new daily alert of the same kind for the person, the older open
	copies are closed (Cancelled, comment "replaced by today's"). Runs before each plan, so old November copies go too."""
	rows = []
	for t in frappe.get_all("ToDo", filters={"allocated_to": user, "status": "Open"},
			fields=["name", "description", "assigned_by", "creation", "reference_name"], limit=0):
		rows.append({"name": t.name, "title": frappe.utils.strip_html(t.description or ""), "created": str(t.creation),
			"system": (t.assigned_by or "Administrator") == "Administrator" and not t.reference_name})
	stale = R.stale_copies(rows)
	for name in stale:
		frappe.db.set_value("ToDo", name, "status", "Cancelled")
		frappe.get_doc({"doctype": "Comment", "comment_type": "Comment", "reference_doctype": "ToDo", "reference_name": name,
			"content": "Closed by SK App: replaced by today's copy of the same reminder / आजच्या नवीन सूचनेने बदलले"}).insert(ignore_permissions=True)
	return len(stale)


def make_plan(user: str, day=None, person: dict | None = None) -> str:
	"""Today's plan: yesterday's leftovers first, then pending work sorted overdue -> due date -> money -> age, 420 min."""
	day = getdate(day or nowdate())
	functions = _functions(user)
	try:
		tidy_alerts(user)
	except Exception:
		frappe.log_error(f"SK 480 tidy alerts {user}")
	items = pending_items(user, functions, day)
	prev = frappe.get_all(DT, filters={"user": user, "date": ["<", day]}, fields=["name"], order_by="date desc", limit=1)
	first = {}
	if prev:
		for it in frappe.get_all("SK Day Plan Item", filters={"parent": prev[0].name, "parenttype": DT, "done": 0, "moved_to": ["is", "not set"]},
				fields=["item_key", "title", "ref_doctype", "ref_name", "minutes", "first_planned", "value", "due"]):
			first[it.item_key] = str(it.first_planned or day)
			if it.ref_name and _closed(it.ref_doctype, it.ref_name):
				continue
			kind = it.item_key[6:] if (it.item_key or "").startswith("alert:") else R.alert_kind(it.title)
			if kind or (it.ref_doctype == "ToDo" and not frappe.db.exists("ToDo", {"name": it.ref_name, "status": "Open"})):
				continue  # SK 9-Dec: reminders are never carried over; today's newest copy comes in fresh
			items.append({"key": it.item_key, "title": it.title, "doctype": it.ref_doctype or "", "name": it.ref_name or "", "minutes": it.minutes,
				"overdue": True, "due": str(it.due or ""), "value": flt(it.value), "age": 0, "carried": True})
	plan = R.fill_plan(items)
	name = _find(user, day)
	doc = frappe.get_doc(DT, name) if name else frappe.new_doc(DT)
	if not name:
		person = person or next((p for p in people() if p["user"] == user), None) or {}
		doc.update({"user": user, "date": day, "person_name": person.get("full_name") or user, "employee": person.get("employee"), "function": person.get("home")})
	moved_in = [it.as_dict() for it in doc.get("plan_items") or [] if it.moved_from]
	doc.set("plan_items", [])
	for p in plan:
		doc.append("plan_items", {"item_key": p["key"][:140], "title": (p["title"] or "")[:140], "ref_doctype": p["doctype"] or None, "ref_name": p["name"] or None,
			"minutes": p["minutes"], "first_planned": first.get(p["key"]) or day, "value": p.get("value") or 0, "due": p.get("due") or None})
	for it in moved_in:
		doc.append("plan_items", {k: it.get(k) for k in ("item_key", "title", "ref_doctype", "ref_name", "minutes", "first_planned", "value", "due", "moved_from")})
	doc.plan_total = len(doc.plan_items)
	doc.flags.ignore_permissions = True
	doc.save() if name else doc.insert()
	return doc.name


def morning_plans(day=None):
	"""Scheduler 8:30 AM: everybody's plan."""
	if not frappe.db.exists("DocType", DT):
		return
	frappe.flags.sk_std_minutes = None
	for p in people():
		try:
			make_plan(p["user"], day, person=p)
			frappe.db.commit()
		except Exception:
			frappe.db.rollback()
			frappe.log_error(f"SK 480 plan {p['user']}")


# ---------- views ----------

def _plan_rows(doc_name, today) -> list[dict]:
	if not doc_name:
		return []
	return [{"row": r.name, "title": r.title, "doctype": r.ref_doctype, "name": r.ref_name, "minutes": cint(r.minutes), "done": cint(r.done),
		"late": R.days_late(r.first_planned, today) if not r.done else 0, "moved_to": r.moved_to, "moved_from": r.moved_from}
		for r in frappe.get_all("SK Day Plan Item", filters={"parent": doc_name, "parenttype": DT},
			fields=["name", "title", "ref_doctype", "ref_name", "minutes", "done", "first_planned", "moved_to", "moved_from"], order_by="idx asc")]


def _rows(doc_name) -> list[dict]:
	labels = {k: (s.get("label_en"), s.get("label_mr")) for k, s in std().items()}
	return [{"activity": r.activity, "label": labels.get(r.activity, (r.label, ""))[0] or r.label, "label_mr": labels.get(r.activity, ("", ""))[1],
		"count": r.count, "minutes": round(flt(r.minutes)), "example": r.example}
		for r in frappe.get_all("SK Day Minutes Row", filters={"parent": doc_name, "parenttype": DT}, fields=["activity", "label", "count", "minutes", "example"], order_by="idx asc")] if doc_name else []


def my_time(user: str) -> dict:
	"""My Day top card: Today X / 480, score, the plan with minutes, the day's activities, one-tap Work Book types."""
	day = getdate()
	if user not in counted_users():  # not an Active Employee: no ring, no row
		return None
	try:
		res = compute(user, day)
		frappe.db.commit()
	except Exception:
		frappe.log_error(f"SK 480 my_time {user}")
		res = None
	name = _find(user, day)
	if name and not frappe.db.count("SK Day Plan Item", {"parent": name, "parenttype": DT}) and now_datetime().hour >= 8:
		try:
			make_plan(user, day)
			compute(user, day)
			frappe.db.commit()
		except Exception:
			frappe.log_error(f"SK 480 late plan {user}")
	v = frappe.db.get_value(DT, name, ["minutes_engaged", "score", "plan_total", "plan_done", "ai_action"], as_dict=True) if name else {}
	v = v or {}
	minutes = round(flt(v.get("minutes_engaged")))
	types = R.work_types(_functions(user))
	return {"date": str(day), "minutes": minutes, "of": R.DAY_MINUTES, "score": cint(v.get("score")), "c": R.colour(cint(v.get("score"))),
		"plan": _plan_rows(name, day), "plan_total": cint(v.get("plan_total")), "plan_done": cint(v.get("plan_done")),
		"rows": _rows(name), "ai": v.get("ai_action") or "", "work_types": [{"key": w, "en": w, "mr": R.WORK_TYPE_MR.get(w, w)} for w in types],
		"ok": res is not None}


def tap_work(user: str, work_type: str, photo: str | None = None) -> dict:
	"""One tap for a non-ERP activity (visit, cold call, supplier call, stage photo, meeting): a typed Work Book entry."""
	if work_type not in R.WORK_TYPE_MR:
		frappe.throw(_("Unknown type of work"))
	frappe.get_doc({"doctype": "SK Work Log", "user": user, "date": getdate(), "entry_type": "Extra Work", "work_type": work_type,
		"description": work_type, "photo": photo, "status": "Done"}).insert(ignore_permissions=True)
	return my_time(user)


def _viewer_scope(viewer: str) -> tuple[str, list[dict]]:
	"""SK sees all, a manager their own team, HR (Samir) a presence view of everyone, others only themselves."""
	from sk_app import day_report
	from sk_app.core.people import is_ceo

	staff = people()
	if is_ceo(viewer):
		return "all", [p for p in staff if p["user"] != viewer]
	team = {p.user for p in day_report._team(viewer)}
	if team:
		return "team", [p for p in staff if p["user"] in team]
	if "HR" in _functions(viewer):
		return "presence", staff
	return "self", [p for p in staff if p["user"] == viewer]


def _top_gap(doc_name, minutes) -> str:
	late = frappe.db.count("SK Day Plan Item", {"parent": doc_name, "parenttype": DT, "done": 0, "moved_to": ["is", "not set"]}) if doc_name else 0
	if minutes < R.NOON_MINUTES:
		return f"Only {round(minutes)} min in ERPNext / ERPNext मध्ये फक्त {round(minutes)} मि."
	if late:
		return f"{late} plan items open / प्लॅनची {late} कामे बाकी"
	return ""


def team_day_time(viewer: str, day=None) -> dict:
	"""Team Reports → Time: one row per person (name, thumb in / out, minutes / 480, score, top gap, AI action),
	the team's 7-day trend line of average minutes."""
	day = getdate(day or nowdate())
	scope, staff = _viewer_scope(viewer)
	users = [p["user"] for p in staff]
	docs = {r.user: r for r in frappe.get_all(DT, filters={"date": day, "user": ["in", users or [""]]},
		fields=["name", "user", "thumb_in", "thumb_out", "first_action", "last_action", "minutes_engaged", "score", "plan_total", "plan_done", "ai_action", "target_pct"])}
	out = []
	for p in staff:
		d = docs.get(p["user"])
		mins = round(flt(d.minutes_engaged)) if d else 0
		row = {"user": p["user"], "full_name": p["full_name"], "function": p.get("home"), "thumb_in": str(d.thumb_in or "") if d else "",
			"thumb_out": str(d.thumb_out or "") if d else "", "minutes": mins, "of": R.DAY_MINUTES, "pct": R.engagement_pct(mins)}
		if scope != "presence":
			sc = cint(d.score) if d else 0
			row.update({"score": sc, "c": R.colour(sc), "gap": _top_gap(d.name if d else None, mins), "ai": (d.ai_action or "") if d else "",
				"plan_total": cint(d.plan_total) if d else 0, "plan_done": cint(d.plan_done) if d else 0, "name": d.name if d else None})
		out.append(row)
	out.sort(key=lambda r: (r.get("score", r["minutes"]), r["minutes"]))
	trend = []
	for i in range(6, -1, -1):
		dd = add_days(day, -i)
		vals = [flt(v) for v in frappe.get_all(DT, filters={"date": dd, "user": ["in", users or [""]]}, pluck="minutes_engaged")]
		trend.append({"m": f"{getdate(dd).day}/{getdate(dd).month}", "v": round(sum(vals) / len(vals)) if vals else None, "t": R.DAY_MINUTES})
	return {"date": str(day), "scope": scope, "people": out, "trend": trend,
		"under": sum(1 for r in out if r["pct"] < 50), "total": len(out)}


def day_detail(viewer: str, user: str, day=None) -> dict:
	"""Tap a person: the day's records (activities with an example record), the plan, and the person's 7-day line."""
	day = getdate(day or nowdate())
	scope, staff = _viewer_scope(viewer)
	if user != viewer and user not in {p["user"] for p in staff}:
		frappe.throw(_("This person is not in your team"), frappe.PermissionError)
	name = _find(user, day)
	trend = []
	for i in range(6, -1, -1):
		dd = add_days(day, -i)
		v = frappe.db.get_value(DT, {"user": user, "date": dd}, "minutes_engaged")
		trend.append({"m": f"{getdate(dd).day}/{getdate(dd).month}", "v": round(flt(v)) if v is not None else None, "t": R.DAY_MINUTES})
	free = {}
	if scope in ("all", "team"):
		for p in staff:
			m = frappe.db.get_value(DT, {"user": p["user"], "date": day}, "minutes_engaged")
			free[p["user"]] = {"full_name": p["full_name"], "free": max(0, R.DAY_MINUTES - round(flt(m)))}
	return {"user": user, "date": str(day), "rows": _rows(name) if scope != "presence" else [], "plan": _plan_rows(name, day) if scope != "presence" else [],
		"trend": trend, "can_move": scope in ("all", "team"),
		"members": sorted(({"user": u, **v} for u, v in free.items() if u != user), key=lambda x: -x["free"])}


def move_item(viewer: str, row: str, to_user: str) -> dict:
	"""Manager, one tap: a plan item goes to another person's plan today (with a ToDo on the record)."""
	it = frappe.get_doc("SK Day Plan Item", row)
	src = frappe.get_doc(DT, it.parent)
	scope, staff = _viewer_scope(viewer)
	allowed = {p["user"] for p in staff}
	if scope not in ("all", "team") or src.user not in allowed or to_user not in allowed:
		frappe.throw(_("Only the manager can move work in the team"), frappe.PermissionError)
	day = getdate(src.date)
	target = _find(to_user, day) or make_plan(to_user, day)
	tdoc = frappe.get_doc(DT, target)
	tdoc.append("plan_items", {"item_key": it.item_key, "title": it.title, "ref_doctype": it.ref_doctype, "ref_name": it.ref_name, "minutes": it.minutes,
		"first_planned": it.first_planned, "value": it.value, "due": it.due, "moved_from": src.user})
	tdoc.flags.ignore_permissions = True
	tdoc.save()
	frappe.db.set_value("SK Day Plan Item", row, "moved_to", to_user)
	if it.ref_doctype and it.ref_name:
		frappe.get_doc({"doctype": "ToDo", "allocated_to": to_user, "assigned_by": viewer, "date": day, "priority": "High", "status": "Open",
			"reference_type": it.ref_doctype, "reference_name": it.ref_name,
			"description": f"[Moved by {frappe.db.get_value('User', viewer, 'full_name') or viewer}] {it.title}"}).insert(ignore_permissions=True)
	return {"moved": row, "to": to_user}


# ---------- step 3: noon nudge for everyone ----------

def noon(now=None):
	"""12 noon: under 120 minutes → one red card (ToDo) with the top 3 plan items. The sales '0 calls by noon' stays."""
	now = get_datetime(now or now_datetime())
	from sk_app.activities import _is_holiday

	day = now.date()
	if _is_holiday(day) or day.weekday() == 6:
		return
	keep = counted_users()
	for r in frappe.get_all(DT, filters={"date": day, "noon_nudged": 0}, fields=["name", "user", "minutes_engaged"]):
		if r.user not in keep or not R.noon_due(r.minutes_engaged, now.hour):
			continue
		top = [x["title"] for x in _plan_rows(r.name, day) if not x["done"] and not x["moved_to"]][:3]
		text = f"{NOON_MARK} {round(flt(r.minutes_engaged))} of 480 min by 12 noon. Do these first: " + ("; ".join(top) if top else "your My Day list")
		text += " | दुपारी १२ पर्यंत ४८० पैकी फक्त " + str(round(flt(r.minutes_engaged))) + " मिनिटे. आधी ही कामे करा."
		frappe.get_doc({"doctype": "ToDo", "allocated_to": r.user, "date": day, "priority": "High", "status": "Open", "description": text}).insert(ignore_permissions=True)
		frappe.db.set_value(DT, r.name, "noon_nudged", 1)
	frappe.db.commit()


# ---------- step 4: the 7 AI rules (ToDos in the ai_actions style) ----------

def _last_days(user, day, n=2) -> list:
	"""The person's last n working days before `day` (Sundays and company holidays left out)."""
	from sk_app.activities import _is_holiday

	rows = frappe.get_all(DT, filters={"user": user, "date": ["<", day]}, fields=["date", "engagement_pct", "thumb_in", "score", "minutes_engaged"],
		order_by="date desc", limit=n + 6)
	return [r for r in rows if getdate(r.date).weekday() != 6 and not _is_holiday(r.date)][:n][::-1]


def _manager(user) -> str | None:
	return frappe.db.get_value("SK App User", {"user": user}, "manager")


def _name(user) -> str:
	return frappe.db.get_value("SK App User", {"user": user}, "full_name") or user


def _hr_users() -> list[str]:
	from sk_app.core.people import users_with_function

	return [u for u in users_with_function("HR") if u != "Administrator"]


def _revisions(user, since) -> dict:
	out = {}
	for q in frappe.get_all("Quotation", filters={"owner": user, "amended_from": ["is", "set"], "creation": [">=", since], "docstatus": ["<", 2]},
			fields=["name", "amended_from"]):
		root = q.amended_from
		for _i in range(10):
			up = frappe.db.get_value("Quotation", root, "amended_from")
			if not up:
				break
			root = up
		out[root] = out.get(root, 0) + 1
	return out


def ai_rules_for(user: str, functions: list[str] | None = None, day=None) -> list[dict]:
	"""The 480-day actions for this person to act on (their own, and as a manager / HR for their people).
	Same shape as ai_actions.rules: {key, text, why, priority, term, days}; keys start with 't480:'."""
	from sk_app import day_report
	from sk_app.core.people import is_ceo

	day = getdate(day or nowdate())
	functions = functions if functions is not None else _functions(user)
	out = []

	def act(key, text, why, prio="Medium", term="short", days=0):
		out.append({"key": f"{AI_PREFIX}:{key}", "text": text, "why": why, "priority": prio, "term": term, "days": days})

	ceo = is_ceo(user)
	staff = {p["user"]: p for p in people()}
	team = [p.user for p in day_report._team(user)] if not ceo else [u for u in staff if u != user]
	# SK: person + manager. The CEO acts for the people reporting to him (or to nobody); the manager chain does the rest
	team = [u for u in team if _manager(u) == user or (ceo and not _manager(u))]
	me = set() if ceo else {user}  # the CEO's own day is not nagged
	hr = user in _hr_users()
	ceos = {u for u in staff if is_ceo(u)}
	# (1) under 50% two days running
	for u in (me | set(team) | (set(staff) - ceos if hr else set())):
		if u not in staff:
			continue
		last = _last_days(u, day)
		hit = R.rule_low_two_days([cint(x.engagement_pct) for x in last], [bool(x.thumb_in) for x in last])
		if not hit:
			continue
		who = "You" if u == user else _name(u)
		if u == user or u in team:
			act(f"low:{u}", f"{who}: under 50% of the 480-minute day for 2 days ({hit['pcts'][0]}%, {hit['pcts'][1]}%) - plan the day's first 3 items now",
				"Minutes counted from ERPNext records (SK Day Minutes)", "High")
		if hr and hit["to_hr"] and u != user:
			act(f"nothumb:{u}", f"{_name(u)}: under 50% for 2 days and no thumb punch - check attendance", "No Employee Checkin on those days", "High")
	# (2) second 'no calls by noon' in a week -> manager
	week_ago = add_days(day, -7)
	for u in team:
		n = frappe.db.count("ToDo", {"allocated_to": u, "description": ["like", "[No calls by noon]%"], "date": [">=", week_ago]})
		if R.rule_noon_twice(n):
			act(f"noon:{u}", f"{_name(u)}: {n} days with no calls by noon this week - talk to them today", "Red 'no calls by noon' cards this week", "High")
	# (3) busy but low target -> coaching on the losing stage
	for u in me | set(team):
		rows = frappe.get_all(DT, filters={"user": u, "date": [">=", week_ago]}, fields=["engagement_pct", "target_pct"], limit=7)
		if not rows:
			continue
		eng = round(sum(cint(r.engagement_pct) for r in rows) / len(rows))
		tgt = flt(rows[0].target_pct) if frappe.db.exists("SK KPI Target", {"user": u, "active": 1}) else None
		if R.rule_busy_low_target(eng, tgt):
			stage = _losing_stage(u)
			who = "You are" if u == user else f"{_name(u)} is"
			act(f"coach:{u}", f"{who} busy ({eng}% of 480) but at {round(tgt)}% of the month target - coaching on the '{stage}' stage where deals are lost",
				"Week minutes vs SK KPI Target", "Medium", "long", 7)
	# (4) a quote revised 3+ times -> check costing with SK
	for u in me | set(team):
		for q in R.rule_quote_revised(_revisions(u, add_days(day, -30))):
			act(f"rev:{q}", f"Quotation {q} revised 3+ times - check the costing with SK before the next revision", f"Revisions by {_name(u)} in 30 days")
	# (5) pending work >2 days late -> move to a team member with free minutes (managers)
	if team:
		free = {}
		for u in team:
			m = frappe.db.get_value(DT, {"user": u, "date": add_days(day, -1)}, "minutes_engaged")
			free[u] = max(0, R.DAY_MINUTES - round(flt(m))) if m is not None else 0
		for u in team:
			name = _find(u, day) or frappe.db.get_value(DT, {"user": u, "date": add_days(day, -1)}, "name")
			late = [r for r in _plan_rows(name, day) if r["late"] >= R.LATE_DAYS and not r["moved_to"]][:3]
			for m in R.rule_move_late(late, free, u):
				act(f"move:{m['row']}", f"{_name(u)}: '{m['title']}' is {m['late']} days late - move it to {_name(m['to'])} ({m['free']} free min)",
					"Plan items not done for 2+ days; tap Move on Team Reports → Time")
	# (6) too much Work Book time
	for u in me | set(team):
		name = frappe.db.get_value(DT, {"user": u, "date": add_days(day, -1)}, "name")
		if not name:
			continue
		rows = _rows(name)
		wb = sum(r["minutes"] for r in rows if r["activity"] in ("work_book", "meeting"))
		tot = sum(r["minutes"] for r in rows)
		if R.rule_work_book_heavy(wb, tot):
			who = "Your" if u == user else f"{_name(u)}'s"
			act(f"wb:{u}", f"{who} Work Book took {wb} of {tot} min yesterday - do that work in its SK App screen (quote, PO, job card) so ERPNext has it",
				"Work Book minutes vs the day", "Medium")
	# (7) weekly top-performer pattern (Monday), for the others in the team
	if day.weekday() == 0 and (team or ceo):
		pool = (set(team) | {user}) if team else set(staff)
		week = {}
		for u in pool:
			docs = frappe.get_all(DT, filters={"user": u, "date": ["between", [add_days(day, -7), add_days(day, -1)]]}, fields=["name", "score"])
			if not docs:
				continue
			acts = {}
			for d in docs:
				for r in _rows(d.name):
					acts[r["label"]] = acts.get(r["label"], 0) + r["minutes"]
			week[u] = {"score": sum(cint(d.score) for d in docs) / len(docs), "acts": acts}
		top = R.rule_top_pattern(week)
		if top and top["user"] != user:
			act("top", f"Last week's top: {_name(top['user'])} (score {top['score']}) - most time on {', '.join(top['acts'])}; try the same this week",
				"Week scores from SK Day Minutes", "Low", "long", 6)
	return out


def _losing_stage(user) -> str:
	if not _has("CRM Deal"):
		return "Quotation"
	lost = [s for s in frappe.get_all("CRM Deal Status", filters={"type": "Lost"}, pluck="name")]
	rows = frappe.get_all("CRM Deal", filters={"deal_owner": user, "status": ["in", lost or [""]]}, pluck="name", limit=100)
	stages = {}
	for d in rows:
		prev = frappe.get_all("CRM Status Change Log", filters={"parent": d, "parenttype": "CRM Deal"}, fields=["from"], order_by="idx desc", limit=2)
		if len(prev) > 1:
			stages[prev[1]["from"]] = stages.get(prev[1]["from"], 0) + 1
	return max(stages, key=stages.get) if stages else "Quotation"


def own_action(user) -> str:
	"""The first 480 action for the person, saved on their SK Day Minutes for the screen and the mail."""
	acts = [a for a in ai_rules_for(user) if a["key"].endswith(f":{user}") or a["key"].startswith(f"{AI_PREFIX}:rev:")]
	return acts[0]["text"] if acts else ""


# ---------- step 4: lines in the existing 7 AM mail (no new mail) ----------

def mail_lines(day=None, users: list[str] | None = None) -> list[dict]:
	"""People under 50% on the day with their AI action (for the night check's one mail)."""
	day = getdate(day or add_days(nowdate(), -1))
	keep = counted_users()
	users = [u for u in (users if users is not None else keep) if u in keep]
	f = {"date": day, "engagement_pct": ["<", 50], "user": ["in", users or [""]]}
	return [{"user": r.user, "name": r.person_name, "minutes": round(flt(r.minutes_engaged)), "score": cint(r.score), "ai": r.ai_action or ""}
		for r in frappe.get_all(DT, filters=f, fields=["user", "person_name", "minutes_engaged", "score", "ai_action"], order_by="minutes_engaged asc")]


def mail_html(lines: list[dict], day) -> str:
	if not lines:
		return ""
	esc = frappe.utils.escape_html
	rows = "".join(f"<tr><td><b style='color:#2A6EB4'>{esc(r['name'])}</b></td><td align=center>{r['minutes']} / 480</td><td align=center>{r['score']}</td>"
		f"<td>{esc(r['ai'] or 'Plan the first 3 items of My Day')}</td></tr>" for r in lines)
	return (f"<p>480-minute day of {day} / {day} चा ४८० मिनिटांचा दिवस: under 50% / ५०% पेक्षा कमी</p>"
		"<table border=1 cellpadding=4 style='border-collapse:collapse'><tr><th align=left>Person / व्यक्ती</th><th>Minutes / मिनिटे</th>"
		f"<th>Score / गुण</th><th align=left>AI action / AI कृती</th></tr>{rows}</table>")


def save_actions(day=None):
	"""After the final count: each person's own first 480 action on their day record (screen + mail)."""
	day = getdate(day or nowdate())
	for p in people():
		name = _find(p["user"], day)
		if not name:
			continue
		try:
			frappe.db.set_value(DT, name, "ai_action", own_action(p["user"])[:500], update_modified=False)
		except Exception:
			frappe.log_error(f"SK 480 action {p['user']}")
	frappe.db.commit()
