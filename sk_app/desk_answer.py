"""Instant desk answer (SK 8-Dec "instant only", "direct communication from app user to ERPNext"): reads what is already
saved in ERPNext and answers the person on save, with no outside or paid service. The matching rules are in
desk_answer_rules.py. Only the person's OWN records are read for a live answer, and only the FAQ / lessons / facts of
their own role are shown; a clear match in another role gets "outside of your role"."""

import frappe
from frappe.utils import flt, fmt_money, nowdate, strip_html

from sk_app import desk_answer_rules as rules


def _lines(en: str, mr: str | None) -> str:
	return en.strip() + (f"\n\n{mr.strip()}" if (mr or "").strip() and mr.strip() != en.strip() else "")


def _items(functions: list) -> list:
	"""Every saved answer the desk may give, with the role it belongs to."""
	out = []
	if frappe.db.exists("DocType", "SK Library Item"):
		for r in frappe.get_all("SK Library Item", filters={"enabled": 1, "audience": "Internal",
				"category": ["in", ["FAQ", "Manual", "Sales Manual"]]}, fields=["name", "title", "text", "text_marathi", "function"], limit=0):
			if strip_html(r.text or "").strip():
				out.append({"source": f"SK Library Item/{r.name}", "fn": r.function or "All", "title": r.title or "",
					"body": strip_html(r.text), "answer_en": strip_html(r.text).strip(), "answer_mr": strip_html(r.text_marathi or "").strip()})
	if frappe.db.exists("DocType", "SK Training Lesson"):
		for r in frappe.get_all("SK Training Lesson", filters={"published": 1}, fields=["name", "title", "topic", "content",
				"content_marathi", "function"], limit=0):
			body = strip_html(r.content or "").strip()
			if body:
				out.append({"source": f"SK Training Lesson/{r.name}", "fn": r.function or "All", "title": f"{r.title or ''} {r.topic or ''}",
					"body": body, "answer_en": f"{r.title}: {body[:700]}", "answer_mr": strip_html(r.content_marathi or "").strip()[:700]})
	if frappe.db.exists("DocType", "SK Known Fact"):
		for r in frappe.get_all("SK Known Fact", filters={"status": "Active", "area": ["in", list(rules.FACT_AREA)]},
				fields=["name", "topic", "keywords", "fact", "area"], limit=0):
			out.append({"source": f"SK Known Fact/{r.name}", "fn": rules.FACT_AREA[r.area], "title": f"{r.topic or ''} {r.keywords or ''}",
				"body": r.fact or "", "answer_en": strip_html(r.fact or "").strip(), "answer_mr": ""})
	if frappe.db.has_column("Issue", "sk_kind"):
		from sk_app.issue_desk import NOT_YOUR_ROLE, READY_NOT_AREAS

		for r in frappe.get_all("Issue", filters={"sk_kind": ["in", ["Question", "Problem"]], "status": ["in", ["Resolved", "Closed"]],
				"sk_function": ["in", (functions or []) + ["All"]], "sk_ready_hidden": 0, "sk_solution": ["in", ["Answer only", "Training needed"]]},
				fields=["name", "description", "resolution_details", "sk_function", "sk_user_ok", "sk_area"], order_by="creation desc", limit=300):
			answer = strip_html(r.resolution_details or "").strip()
			if not answer or r.sk_user_ok == "No" or r.sk_area in READY_NOT_AREAS or NOT_YOUR_ROLE.split(" / ")[0] in answer:
				continue
			out.append({"source": f"Issue/{r.name}", "fn": r.sk_function or "All", "title": strip_html(r.description or ""),
				"body": "", "answer_en": answer, "answer_mr": ""})
	return out


def _live(user: str, intent: str) -> dict | None:
	"""Facts about the person's own records only (their employee, their ToDos, quotes they own)."""
	if intent == "leave":
		emp = frappe.db.get_value("Employee", {"user_id": user, "status": "Active"}, "name")
		if not emp or not frappe.db.exists("DocType", "Leave Type"):
			return None
		from hrms.hr.doctype.leave_application.leave_application import get_leave_balance_on

		parts = []
		for lt in frappe.get_all("Leave Type", filters={"is_lwp": 0}, pluck="name", order_by="name asc"):
			try:
				bal = flt(get_leave_balance_on(emp, lt, nowdate()))
			except Exception:
				continue
			if bal:
				parts.append(f"{lt}: {bal:g}")
		waiting = frappe.db.count("Leave Application", {"employee": emp, "status": "Open", "docstatus": 0})
		en = "Your leave balance today: " + (", ".join(parts) or "no leave left") + f". Leave requests waiting for approval: {waiting}."
		mr = "आजची तुमची रजा शिल्लक: " + (", ".join(parts) or "रजा शिल्लक नाही") + f". मंजुरीसाठी थांबलेले रजा अर्ज: {waiting}."
		return {"en": en, "mr": mr}
	if intent == "tasks":
		rows = frappe.get_all("ToDo", filters={"allocated_to": user, "status": "Open"}, fields=["description", "date"],
			order_by="date asc", limit=3)
		n = frappe.db.count("ToDo", {"allocated_to": user, "status": "Open"})
		top = "; ".join(strip_html(r.description or "")[:80] for r in rows)
		return {"en": f"You have {n} open tasks in My Day." + (f" First: {top}" if top else ""),
			"mr": f"My Day मध्ये तुमची {n} कामे बाकी आहेत." + (f" पहिली: {top}" if top else "")}
	if intent == "quotes":
		rows = frappe.get_all("Quotation", filters={"owner": user, "docstatus": ["<", 2], "status": ["not in", ["Ordered", "Lost", "Cancelled"]]},
			fields=["docstatus", "net_total"], limit=0)
		draft = [r for r in rows if r.docstatus == 0]
		sent = [r for r in rows if r.docstatus == 1]
		money = lambda rs: fmt_money(sum(flt(r.net_total) for r in rs), currency="INR", precision=0)
		return {"en": f"Your open quotes: {len(sent)} sent ({money(sent)}), {len(draft)} still draft ({money(draft)}). Open My Quotes to see them.",
			"mr": f"तुमचे उघडे कोटेशन: {len(sent)} पाठवलेले ({money(sent)}), {len(draft)} ड्राफ्ट ({money(draft)}). पाहण्यासाठी My Quotes उघडा."}
	return None


def instant(user: str, kind: str, text: str, functions: list, boss: bool = False, follow: bool = False) -> dict:
	"""{"state": answered | personal | outside | pending, "answer_en", "answer_mr", "source"}.
	follow: a follow-up under an earlier reply: a saved answer is used only on a strong match."""
	if kind == "Suggestion":
		return {"state": "pending", "answer_en": rules.PENDING[0], "answer_mr": rules.PENDING[1]}
	# SK 19-Dec (ISS-2026-00061): a Problem ("my quotation is not moving ...") is not a question about one's own
	# counts; the live figures answer only a Question
	intent = rules.live_intent(text) if kind == "Question" else None
	if intent:
		try:
			got = _live(user, intent)
		except Exception:
			frappe.log_error("SK desk instant live answer")
			got = None
		if got:
			return {"state": "personal", "answer_en": got["en"], "answer_mr": got["mr"], "source": f"live/{intent}"}
	steps = rules.howto(text, functions, boss)  # SK 9-Dec: exact tap steps first, with the asker's own record where it helps
	if steps:
		extra = _safe_record(user, text, steps["key"])
		if extra:
			steps = {**steps, "answer_en": f"{steps['answer_en']}\n\n{extra['en']}", "answer_mr": f"{steps['answer_mr']}\n\n{extra['mr']}"}
		return {k: steps.get(k) for k in ("state", "answer_en", "answer_mr", "source")}
	out = rules.best(text, _items(functions), functions, boss, strict=follow)
	return {k: out.get(k) for k in ("state", "answer_en", "answer_mr", "source", "fn")}


def _safe_record(user: str, text: str, key: str) -> dict | None:
	try:
		return _record(user, text, key)
	except Exception:
		frappe.log_error("SK desk instant record line")
		return None


def _record(user: str, text: str, key: str) -> dict | None:
	"""The deal the question names (CRM-DEAL-2026-00190 / "deal 190"), else the asker's own open deals with a design step."""
	if key not in ("design_status", "make_drawing") or not frappe.db.exists("DocType", "CRM Deal"):
		return None
	import re

	from sk_app.deal_flow import _status_field as _design_field

	field = _design_field()
	if not field:
		return None
	names = []
	m = re.search(r"CRM-DEAL-\d{4}-\d+", text or "", re.I) or re.search(r"\bdeal\s*(?:no\.?)?\s*(\d{1,5})\b", text or "", re.I)
	if m:
		name = m.group(0).upper() if m.group(0).upper().startswith("CRM-DEAL") else None
		if not name:
			name = frappe.db.get_value("CRM Deal", {"name": ["like", f"%-{int(m.group(1)):05d}"], "deal_owner": user}, "name")
		if name and frappe.db.exists("CRM Deal", {"name": name, "deal_owner": user}):
			names = [name]
	if not names:
		closed = frappe.get_all("CRM Deal Status", filters={"type": ["in", ["Won", "Lost"]]}, pluck="name")
		names = frappe.get_all("CRM Deal", filters={"deal_owner": user, field: ["is", "set"], "status": ["not in", closed or [""]]},
			pluck="name", order_by="modified desc", limit=3)
	if not names:
		return None
	from sk_app.cabin_quote import design_value

	en, mr = [], []
	for n in names:
		d = frappe.db.get_value("CRM Deal", n, ["organization", field], as_dict=True) or {}
		price = design_value(n)
		money = f" · Design price Rs {price:,.0f}" if price else ""
		en.append(f"• {n} {d.get('organization') or ''}: Design: {d.get(field) or '-'}{money}")
		mr.append(f"• {n} {d.get('organization') or ''}: Design: {d.get(field) or '-'}{money.replace('Design price', 'डिझाइन किंमत')}")
	return {"en": "Your deals now:\n" + "\n".join(en), "mr": "तुमची डील आत्ता:\n" + "\n".join(mr)}
