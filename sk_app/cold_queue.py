"""Cold calling inside SK App (SK 12-Dec, "Approve Rev2", change list SK-MKT-COLD-APP Rev 2, steps 1 and 3-8).

Cold-calling data is NEVER a CRM Lead. Each target is an ERPNext Contact on the Marketing list (sk_marketing = 1) with
five fields the app fills: Caller, Call date, Call result, Next call date, Segment (Cabin / Non-Cabin).

- Monday 7 AM: every caller gets the next 200 targets of their segment, 40 a day Monday-Friday. Cabin → Swati and
  Pranali, all Non-Cabin → Aditya (SK 10-Dec). A Contact linked to a Customer or to an open CRM Lead is never queued.
- The Cold Calling screen shows today's calls; after a call one tap saves the result on the Contact (plus a comment
  and a Work Book "Cold call" entry, so My Day and the 480-minute day count it). "Not picked" and "Call later" come
  back on the next call date. "Interested - has need" opens New Lead filled in: only then it becomes a CRM Lead.
- This week's batch, loaded with department "Cold call <date> <caller>", is moved into the new fields by itself.
The pure rules are in cold_rules.py (unit tested)."""

import frappe
from frappe import _
from frappe.utils import add_days, getdate, nowdate

from sk_app import cold_rules as R
from sk_app.marketing_list import CITY, FIELD as MARKETING

CALLER, CALL_DATE, RESULT, NEXT, SEGMENT = "sk_caller", "sk_call_date", "sk_call_result", "sk_next_call", "sk_segment"
LOG = "Cold call"  # SK Work Log work_type (480-minute day: 3 minutes a call)


def ensure_fields():
	if not frappe.db.exists("DocType", "Contact"):
		return
	from frappe.custom.doctype.custom_field.custom_field import create_custom_fields

	create_custom_fields({"Contact": [
		{"fieldname": SEGMENT, "label": "Segment (cold calling)", "fieldtype": "Select", "options": f"\n{R.CABIN}\n{R.NON_CABIN}",
			"insert_after": CITY, "in_standard_filter": 1},
		{"fieldname": CALLER, "label": "Caller", "fieldtype": "Link", "options": "User", "insert_after": SEGMENT, "in_standard_filter": 1,
			"description": "Set by SK App every Monday (cold calling). Never set on a customer's contact."},
		{"fieldname": NEXT, "label": "Next call date", "fieldtype": "Date", "insert_after": CALLER, "in_standard_filter": 1},
		{"fieldname": CALL_DATE, "label": "Call date", "fieldtype": "Date", "insert_after": NEXT, "read_only": 1},
		{"fieldname": RESULT, "label": "Call result", "fieldtype": "Select", "options": "\n" + "\n".join(R.RESULTS), "insert_after": CALL_DATE,
			"read_only": 1, "in_standard_filter": 1},
	]}, update=True)
	frappe.clear_cache(doctype="Contact")


def ready() -> bool:
	return frappe.db.exists("DocType", "Contact") and frappe.get_meta("Contact").has_field(CALLER)


# ---------- who calls ----------

def _first(user) -> str:
	return ((frappe.db.get_value("User", user, "full_name") or "").split() or [""])[0].title()


def user_of(first_name: str) -> str | None:
	"""The enabled app login whose first name it is (Swati → her login)."""
	want = str(first_name or "").strip().title()
	for u in frappe.get_all("SK App User", filters={"enabled": 1}, pluck="user", order_by="creation asc"):
		if frappe.db.get_value("User", u, "enabled") and _first(u) == want:
			return u
	return None


def callers() -> dict:
	"""{segment: [users]}; site config "sk_cold_callers" ({"Cabin": [user, ...], "Non-Cabin": [...]}) wins."""
	own = frappe.conf.get("sk_cold_callers") or {}
	out = {}
	for seg, names in R.CALLERS.items():
		users = [u for u in own.get(seg, []) if frappe.db.exists("User", u)] if own.get(seg) else [user_of(n) for n in names]
		out[seg] = [u for u in users if u]
	return out


def is_caller(user: str) -> bool:
	return any(user in us for us in callers().values())


# ---------- never queue a customer's contact or an open lead ----------

def _open_lead_mobiles() -> set:
	if not frappe.db.exists("DocType", "CRM Lead"):
		return set()
	from sk_app.lead_status import closed_lead_statuses

	shut = list(closed_lead_statuses())
	filters = {"converted": 0}
	if shut:
		filters["status"] = ["not in", shut]
	rows = frappe.get_all("CRM Lead", filters=filters, fields=["mobile_no", "phone"], limit=0)
	return {R.digits10(x) for r in rows for x in (r.mobile_no, r.phone) if R.digits10(x)}


def blocked(names: list[str], lead_mobiles: set | None = None) -> dict:
	"""{contact: "customer" | "lead"} for the contacts that must not be cold called."""
	if not names:
		return {}
	out = {r.parent: "customer" for r in frappe.get_all("Dynamic Link", filters={"parenttype": "Contact", "parent": ["in", names],
		"link_doctype": "Customer"}, fields=["parent"], limit=0)}
	mobiles = _open_lead_mobiles() if lead_mobiles is None else lead_mobiles
	if mobiles:
		for r in frappe.get_all("Contact", filters={"name": ["in", [n for n in names if n not in out]]}, fields=["name", "mobile_no", "phone"], limit=0):
			if any(R.digits10(x) in mobiles for x in (r.mobile_no, r.phone) if R.digits10(x)):
				out[r.name] = "lead"
	return out


# ---------- this week's loaded batch → the new fields ----------

def migrate_batch() -> int:
	"""Contacts loaded as department "Cold call <date> <caller>" get Caller, Segment and a Next call date (40 a day from
	the batch date). Runs every hour until all are moved; one already called keeps its result."""
	if not ready():
		return 0
	rows = frappe.get_all("Contact", filters={"department": ["like", "Cold call%"], CALLER: ["is", "not set"]},
		fields=["name", "department", SEGMENT, RESULT], order_by="creation asc", limit=0)
	groups: dict = {}
	for r in rows:
		got = R.parse_batch(r.department)
		user = user_of(got[1]) if got else None
		if user:
			groups.setdefault((user, got[0], got[1]), []).append(r)
	n = 0
	for (user, day, first), items in groups.items():
		have = {}
		for d in frappe.get_all("Contact", filters={CALLER: user, NEXT: [">=", day]}, pluck=NEXT, limit=0):
			have[d] = have.get(d, 0) + 1
		dates = R.spread(len(items), day, have)
		for r, d in zip(items, dates):
			values = {CALLER: user, MARKETING: 1, SEGMENT: r.get(SEGMENT) or R.segment_of_caller(first)}
			if r.get(RESULT) not in R.FINAL:
				values[NEXT] = d
			frappe.db.set_value("Contact", r.name, values, update_modified=False)
			n += 1
	return n


# ---------- Monday 7 AM: 200 per caller, 40 a day ----------

def weekly_assign(day=None) -> dict:
	"""Scheduler, Monday 7 AM (also safe to run again: only free slots of the week are filled)."""
	if not ready():
		return {}
	migrate_batch()
	monday = R.monday_of(day or nowdate())
	friday = add_days(monday, 4)
	mobiles = _open_lead_mobiles()
	out = {}
	for seg, users in callers().items():
		if not users:
			continue
		rooms = {}
		for u in users:
			have = {}
			for d in frappe.get_all("Contact", filters={CALLER: u, NEXT: ["between", [monday, friday]], RESULT: ["not in", list(R.FINAL)]},
					pluck=NEXT, limit=0):
				have[getdate(d)] = have.get(getdate(d), 0) + 1
			rooms[u] = R.week_room(have, monday)
		need = sum(len(v) for v in rooms.values())
		if not need:
			continue
		pool = frappe.get_all("Contact", filters={MARKETING: 1, SEGMENT: seg, CALLER: ["is", "not set"], RESULT: ["is", "not set"]},
			pluck="name", order_by="creation asc", limit=need * 3)
		bad = blocked(pool, mobiles)
		pool = [c for c in pool if c not in bad][:need]
		for u, pairs in R.share(pool, rooms).items():
			for contact, d in pairs:
				frappe.db.set_value("Contact", contact, {CALLER: u, NEXT: d}, update_modified=False)
			out[u] = len(pairs)
	return out


def monday_job():
	if getdate(nowdate()).weekday() == 0:
		weekly_assign()


# ---------- the screen ----------

def _fields():
	return ["name", "first_name", "last_name", "company_name", "mobile_no", "phone", "email_id", CITY, SEGMENT, NEXT, CALL_DATE, RESULT]


def _row(r) -> dict:
	person = " ".join(filter(None, [r.first_name, r.last_name]))
	return {"name": r.name, "person": person, "company": r.company_name or "", "title": r.company_name or person,
		"mobile": r.mobile_no or r.phone, "email": r.email_id, "city": r.get(CITY) or "", "segment": r.get(SEGMENT) or "",
		"next": str(r.get(NEXT) or ""), "last_date": str(r.get(CALL_DATE) or ""), "last_result": r.get(RESULT) or ""}


def counts(user: str, day=None) -> dict:
	day = getdate(day or nowdate())
	if not ready():
		return {"done": 0, "interested": 0, "left": 0}
	done = frappe.db.count("SK Work Log", {"user": user, "date": day, "work_type": LOG, "reference_doctype": "Contact"})
	interested = frappe.db.count("Contact", {CALLER: user, CALL_DATE: day, RESULT: R.INTERESTED})
	left = frappe.db.count("Contact", {CALLER: user, NEXT: ["<=", day], RESULT: ["not in", list(R.FINAL)]})
	return {"done": done, "interested": interested, "left": left}


def today_list(user: str, q: str | None = None) -> dict:
	"""The person's calls for today (and any not done earlier), oldest date first; with q: search their whole list."""
	if not ready():
		return {"rows": [], "done": 0, "interested": 0, "left": 0, "profile": None}
	filters = {CALLER: user}
	or_filters = None
	if (q or "").strip():
		like = f"%{q.strip()}%"
		or_filters = [["first_name", "like", like], ["company_name", "like", like], ["mobile_no", "like", like], [CITY, "like", like]]
	else:
		filters.update({NEXT: ["<=", nowdate()], RESULT: ["not in", list(R.FINAL)]})
	rows = frappe.get_all("Contact", filters=filters, or_filters=or_filters, fields=_fields(), order_by=f"{NEXT} asc, creation asc", limit=300)
	bad = blocked([r.name for r in rows])
	out = []
	for r in rows:
		if r.name in bad:
			# found linked to a customer / open lead after it was queued: off the list for good, the owner keeps it
			frappe.db.set_value("Contact", r.name, {CALLER: None, NEXT: None}, update_modified=False)
			continue
		out.append(_row(r))
	return {**counts(user), "rows": out, "profile": _profile_url()}


def _may(user: str, caller: str | None) -> bool:
	if not caller or caller == user:
		return True
	from sk_app.home_kpi import _may_act_for

	return _may_act_for(user, caller)


def save(user: str, contact: str, result: str, later=None, note: str | None = None) -> dict:
	"""One tap after the call."""
	if result not in R.RESULTS:
		frappe.throw(_("Unknown call result"))
	c = frappe.db.get_value("Contact", contact, ["name", CALLER, MARKETING], as_dict=True)
	if not c:
		frappe.throw(_("Contact not found"))
	if not _may(user, c.get(CALLER)):
		frappe.throw(_("This call is in another person's list"), frappe.PermissionError)
	caller = c.get(CALLER) or user
	today = getdate(nowdate())
	nxt = R.next_call(result, today, later)
	frappe.db.set_value("Contact", contact, {CALLER: caller, CALL_DATE: today, RESULT: result, NEXT: nxt}, update_modified=False)
	text = f"{LOG}: {result}" + (f" (next {nxt})" if nxt else "") + (f" · {note.strip()}" if (note or "").strip() else "")
	frappe.get_doc({"doctype": "Comment", "comment_type": "Info", "reference_doctype": "Contact", "reference_name": contact,
		"content": text[:500], "comment_email": caller}).insert(ignore_permissions=True)
	frappe.get_doc({"doctype": "SK Work Log", "user": caller, "date": today, "entry_type": "Extra Work", "work_type": LOG,
		"description": text[:140], "status": "Done", "reference_doctype": "Contact", "reference_name": contact}).insert(ignore_permissions=True)
	out = {"contact": contact, "result": result, "next": str(nxt or ""), **counts(caller)}
	if result == R.INTERESTED:
		r = frappe.db.get_value("Contact", contact, _fields(), as_dict=True)
		out["prefill"] = {**_row(r), "contact": contact, "source": "Cold Calling",
			"segment": r.get(SEGMENT) or ""}
	return out


# ---------- company profile on WhatsApp ----------

def _profile_url() -> str | None:
	"""The company profile from the Library (a Customer item whose title says profile)."""
	if not frappe.db.exists("DocType", "SK Library Item"):
		return None
	r = frappe.get_all("SK Library Item", filters={"enabled": 1, "audience": "Customer", "title": ["like", "%profile%"]},
		fields=["file", "link"], order_by="modified desc", limit=1)
	if not r:
		return None
	url = r[0].link or r[0].file
	return frappe.utils.get_url(url) if url and url.startswith("/") else url


def profile_text(user: str, contact: str) -> dict:
	r = frappe.db.get_value("Contact", contact, ["first_name", "mobile_no", "phone"], as_dict=True) or {}
	who = frappe.db.get_value("User", user, "full_name") or ""
	url = _profile_url()
	msg = (f"Namaste {r.get('first_name') or ''},\nThank you for your time on the call. SK Ind Tech Solutions Pvt Ltd makes portable "
		"cabins, site offices and does machine shifting." + (f"\nOur company profile: {url}" if url else "")
		+ f"\n\n{who + ', ' if who else ''}SK Ind Tech Solutions Pvt Ltd")
	return {"message": msg, "mobile": r.get("mobile_no") or r.get("phone")}


# ---------- counts for the CEO / managers (night mail, team view) ----------

def team_counts(day=None) -> list[dict]:
	if not ready():
		return []
	out = []
	for seg, users in callers().items():
		for u in users:
			out.append({"user": u, "name": frappe.db.get_value("User", u, "full_name") or u, "segment": seg, **counts(u, day)})
	return out


def mail_html(rows: list[dict], day) -> str:
	body = "".join(f"<tr><td>{frappe.utils.escape_html(r['name'])}</td><td>{r['segment']}</td><td align=center>{r['done']}</td>"
		f"<td align=center>{r['interested']}</td><td align=center>{r['left']}</td></tr>" for r in rows)
	return (f"<p>Cold calls on {day} (target {R.PER_DAY} a day each). Left = calls due and not done yet.</p>"
		"<table border=1 cellpadding=4 style='border-collapse:collapse'><tr><th align=left>Caller</th><th>Segment</th><th>Calls</th>"
		f"<th>Interested</th><th>Left</th></tr>{body}</table>"
		"<p><a href='/app/contact?sk_marketing=1&sk_call_result=Interested'>Interested contacts in ERPNext</a></p>")
