"""480-minute day (SK approved 8-Dec-2026): the pure rules, no frappe here (tests run without a site).

A person's working day is 480 minutes. Each piece of work they do in ERPNext is worth a standard number of minutes
(SK Std Minutes, SK can edit them): a call is its talk time + 2, a quotation 30, a sales invoice 15 ... The day's
minutes, capped at 480, show how engaged the day was. The morning plan fills 420 minutes (60 free) from the person's
pending work. The day's score = 40% engagement + 30% plan done + 30% month target. No salary anywhere.
"""

from __future__ import annotations

DAY_MINUTES = 480
PLAN_MINUTES = 420
NOON_MINUTES = 120
LATE_DAYS = 2

ROLES = ("Sales", "Accounts", "Purchase", "Store", "Production", "HR", "All")
RULES = ("create", "submit", "status change", "real duration", "per line", "work book type")

# SK App function -> the role used in SK Std Minutes
ROLE_OF_FUNCTION = {
	"Sales": "Sales", "Marketing": "Sales", "Machine Shifting": "Sales", "Design": "Sales", "Sales Review": "Sales",
	"Accounts": "Accounts", "Purchase": "Purchase", "Stores": "Store", "Production": "Production", "Subcontractor": "Production",
	"Quality": "Production", "HR": "HR", "AI": "HR", "IT / ERP": "HR", "Management": "All",
}

# (activity_key, role, label_en, label_mr, source_doctype, rule, minutes, max_per_day, match_value)
# max_per_day is a minutes cap for the activity (0 = no cap); match_value narrows the rule (status, work type ...)
SEED = [
	("call_connected", "Sales", "Call connected (talk time + 2)", "कॉल लागला (बोलण्याचा वेळ + २)", "CRM Call Log", "real duration", 2, 0, "Completed"),
	("call_missed", "Sales", "Call not answered / busy", "कॉल उचलला नाही / व्यस्त", "CRM Call Log", "create", 2, 0, "No Answer"),
	("lead_new", "Sales", "New lead", "नवीन लीड", "CRM Lead", "create", 5, 0, ""),
	("lead_qualified", "Sales", "Lead qualified", "लीड पात्र केला", "CRM Lead", "status change", 5, 0, "Qualified"),
	("crm_note", "Sales", "CRM note", "CRM नोंद", "FCRM Note", "create", 3, 0, ""),
	("crm_task_done", "Sales", "CRM task done", "CRM काम पूर्ण", "CRM Task", "status change", 3, 0, "Done"),
	("quotation", "Sales", "Quotation", "कोटेशन", "Quotation", "create", 30, 0, ""),
	("quotation_rev", "Sales", "Quotation revision", "सुधारित कोटेशन", "Quotation", "create", 15, 0, "amended"),
	("sales_order", "Sales", "Sales order", "सेल्स ऑर्डर", "Sales Order", "create", 20, 0, ""),
	("deal_stage", "Sales", "Deal stage change", "डील टप्पा बदल", "CRM Deal", "status change", 10, 0, ""),
	("visit", "Sales", "Customer visit (Work Book + GPS photo)", "ग्राहक भेट (वर्क बुक + GPS फोटो)", "SK Work Log", "work book type", 120, 0, "Visit"),
	("cold_call", "Sales", "Cold call", "कोल्ड कॉल", "SK Work Log", "work book type", 3, 0, "Cold call"),
	("gmb_post", "Sales", "Google My Business post", "Google My Business पोस्ट", "SK Work Log", "work book type", 15, 0, "GMB post"),
	("sales_invoice", "Accounts", "Sales invoice", "विक्री बिल", "Sales Invoice", "submit", 15, 0, ""),
	("payment_entry", "Accounts", "Payment entry", "पेमेंट नोंद", "Payment Entry", "submit", 8, 0, ""),
	("purchase_invoice", "Accounts", "Purchase invoice", "खरेदी बिल", "Purchase Invoice", "submit", 10, 0, ""),
	("journal_entry", "Accounts", "Journal entry", "जर्नल नोंद", "Journal Entry", "submit", 8, 0, ""),
	("bank_match", "Accounts", "Bank line matched", "बँक ओळ जुळवली", "Bank Transaction", "per line", 1, 0, "Reconciled"),
	("material_request", "Purchase", "Material request", "मटेरियल रिक्वेस्ट", "Material Request", "create", 5, 0, ""),
	("purchase_order", "Purchase", "Purchase order", "खरेदी ऑर्डर", "Purchase Order", "create", 20, 0, ""),
	("supplier_call", "Purchase", "Supplier call", "सप्लायर कॉल", "SK Work Log", "work book type", 5, 0, "Supplier call"),
	("purchase_receipt", "Store", "Purchase receipt", "माल आवक (GRN)", "Purchase Receipt", "submit", 15, 0, ""),
	("stock_entry", "Store", "Stock entry", "स्टॉक नोंद", "Stock Entry", "submit", 10, 0, ""),
	("stock_reco", "Store", "Stock count line", "स्टॉक मोजणी ओळ", "Stock Reconciliation", "per line", 1, 0, ""),
	("delivery_note", "Store", "Delivery note", "डिलिव्हरी नोट", "Delivery Note", "submit", 20, 0, ""),
	("job_card", "Production", "Job card (real time log)", "जॉब कार्ड (खरा वेळ)", "Job Card", "real duration", 0, 0, ""),
	("quality_inspection", "Production", "Quality inspection", "गुणवत्ता तपासणी", "Quality Inspection", "create", 15, 0, ""),
	("stage_photo", "Production", "Stage photo", "टप्पा फोटो", "SK Work Log", "work book type", 3, 0, "Stage photo"),
	("desk_answer", "All", "Desk issue answered", "डेस्क प्रश्नाचे उत्तर", "Comment", "create", 10, 0, ""),
	("desk_short", "All", "Desk one-word reply", "डेस्क एक शब्द उत्तर", "Comment", "create", 2, 0, "short"),
	("job_applicant", "HR", "Job applicant", "नोकरी अर्जदार", "Job Applicant", "create", 15, 0, ""),
	("interview", "HR", "Interview", "मुलाखत", "Interview", "create", 15, 0, ""),
	("checkin_fix", "HR", "Attendance / check-in fix", "हजेरी / थंब दुरुस्ती", "Attendance", "create", 5, 0, ""),
	("app_user_setup", "HR", "SK App user set up", "SK App वापरकर्ता तयार", "SK App User", "create", 10, 0, ""),
	("training", "All", "Training lesson (lesson length)", "प्रशिक्षण धडा (धड्याचा वेळ)", "SK Training Done", "real duration", 0, 0, ""),
	("dsi", "All", "DSI (daily small improvement)", "DSI (रोजची छोटी सुधारणा)", "SK DSI Entry", "create", 15, 0, ""),
	("meeting", "All", "Meeting (Work Book)", "मीटिंग (वर्क बुक)", "SK Work Log", "work book type", 30, 60, "Meeting"),
	("work_book", "All", "Work Book entry", "वर्क बुक नोंद", "SK Work Log", "work book type", 15, 60, ""),
	("day_report", "All", "Day report", "दिवसाचा अहवाल", "SK Day Report", "create", 5, 0, ""),
]
SEED_KEYS = [s[0] for s in SEED]

# Work Book "type of work" per role (one tap on My Day); each maps to an activity above
WORK_TYPES = {
	"Sales": ["Visit", "Cold call", "GMB post", "Meeting"],
	"Purchase": ["Supplier call", "Meeting"],
	"Production": ["Stage photo", "Meeting"],
	"Store": ["Meeting"], "Accounts": ["Meeting"], "HR": ["Meeting"], "All": ["Meeting"],
}
WORK_TYPE_MR = {"Visit": "भेट", "Cold call": "कोल्ड कॉल", "GMB post": "GMB पोस्ट", "Meeting": "मीटिंग",
	"Supplier call": "सप्लायर कॉल", "Stage photo": "टप्पा फोटो", "Other": "इतर"}


def is_counted(employee_status: str | None, user_enabled, app_enabled, user: str = "") -> bool:
	"""SK 8-Dec live check (Aarti, Employee 'Left'): only an Active Employee with an enabled user and SK App login
	is in the 480-minute day (runs, plan, noon card, Time tab, 7 AM mail)."""
	return employee_status == "Active" and bool(user_enabled) and bool(app_enabled) and user not in ("", "Administrator", "Guest")


def roles_of(functions) -> list[str]:
	out = []
	for f in functions or []:
		r = ROLE_OF_FUNCTION.get(f)
		if r and r not in out:
			out.append(r)
	return out or ["All"]


def work_types(functions) -> list[str]:
	out = []
	for r in roles_of(functions):
		for w in WORK_TYPES.get(r, []):
			if w not in out:
				out.append(w)
	return out or ["Meeting"]


def is_short_reply(text: str) -> bool:
	"""A desk answer of one word ('ok', 'done') is worth 2 minutes, not 10."""
	words = [w for w in (text or "").replace("[Claude answer]", "").split() if w.strip(".,!-")]
	return len(words) <= 1


# ---------- the day's minutes ----------

def event_minutes(std: dict, ev: dict) -> float:
	"""Minutes for one event. std = the SK Std Minutes row; ev = {key, doctype, name, seconds, lines, minutes}."""
	rule = std.get("rule")
	base = float(std.get("minutes") or 0)
	if rule == "real duration":
		real = float(ev.get("minutes") or 0) + float(ev.get("seconds") or 0) / 60.0
		return real + base
	if rule == "per line":
		return base * max(1, int(ev.get("lines") or 1))
	return base


def day_rows(events: list[dict], std: dict) -> tuple[list[dict], float]:
	"""One row per activity: count, minutes (cap per activity per day, Work Book photo entries not capped), an example
	record; each record counted once per activity per day. Returns (rows, total minutes capped at 480)."""
	seen, acc = set(), {}
	for ev in events:
		s = std.get(ev.get("key"))
		if not s:
			continue
		k = (ev["key"], ev.get("doctype") or "", ev.get("name") or "")
		if k in seen:
			continue
		seen.add(k)
		a = acc.setdefault(ev["key"], {"count": 0, "capped": 0.0, "free": 0.0, "example": None})
		a["count"] += 1
		m = event_minutes(s, ev)
		if ev.get("photo") and s.get("rule") == "work book type":
			a["free"] += m  # SK: Work Book time over 60 a day counts only with a photo
		else:
			a["capped"] += m
		if not a["example"] and ev.get("name"):
			a["example"] = f"{ev.get('doctype')} {ev.get('name')}"
	rows = []
	for key, a in acc.items():
		s = std[key]
		cap = float(s.get("max_per_day") or 0)
		mins = (min(a["capped"], cap) if cap else a["capped"]) + a["free"]
		rows.append({"activity": key, "label_en": s.get("label_en") or key, "label_mr": s.get("label_mr") or "",
			"count": a["count"], "minutes": round(mins), "example": a["example"] or ""})
	order = {k: i for i, k in enumerate(SEED_KEYS)}
	rows.sort(key=lambda r: (-r["minutes"], order.get(r["activity"], 99)))
	total = min(float(DAY_MINUTES), float(sum(r["minutes"] for r in rows)))
	return rows, round(total)


# ---------- the morning plan ----------

def plan_sort_key(item: dict):
	"""Overdue first, then the customer's due date, then money value (high first), then age (old first)."""
	due = item.get("due") or "9999-12-31"
	return (0 if item.get("overdue") else 1, str(due)[:10], -float(item.get("value") or 0), -int(item.get("age") or 0),
		str(item.get("title") or ""))


# SK 9-Dec live (8:30 plan of 9-Dec): repeating system alerts are reminders, not work. Each kind is ONE plan line (the
# newest open copy) with its own minutes, after the real work; 0 minutes = not work, never in the plan.
# (kind, title starts with / holds, minutes, close older copies)
ALERTS = [
	("no_calls", ("[No calls by noon]",), 0, True),
	("noon480", ("[Under 120 min by noon]",), 0, True),
	("missed_punch", ("[Missed punch]",), 5, True),
	("people_app", ("People in the app",), 10, True),
	("resume", ("📨 Resume to forward", "Resume to forward"), 15, True),
	("import_gaps", ("Import gaps (source rows",), 5, True),
	("pay_no_bill", ("payments are not against any bill",), 5, True),
	("switch_gate", ("Switch gate ",), 5, False),  # one per module: never closed as a copy of another module's
	("kpi_ai", ("[KPI]",), 10, False),  # AI actions are kept / cancelled by ai_actions itself
]
ALERT_MINUTES = {k: m for k, _p, m, _h in ALERTS}


# SK 10-Dec live (Samir's plan): a reply / decision to read is not 30 minutes of work: 2 minutes each, all on one line
NOTICE = "notice"
NOTICE_MINUTES = 2
NOTICES = ("Reply to your request", "Your leave ", "Your request ISS-", "Good news: the change for your request",
	"Answer to your question", 'Your question "', 'Done: "')
SESSION_MINUTES = 15


def is_notice(title: str) -> bool:
	return (title or "").strip().startswith(NOTICES)


def alert_kind(title: str) -> str | None:
	"""The alert kind of a work item title, "notice" for a reply to read, or None for real work. Only the known texts count
	(SK 10-Dec): a task a Claude / SK Hub session gives has the same owner (Administrator) as a scheduler alert."""
	t = (title or "").strip()
	if is_notice(t):
		return NOTICE
	for kind, pats, _m, _h in ALERTS:
		if any(t.startswith(p) or p in t[:60] for p in pats):
			return kind
	return None


def text_minutes(text: str) -> int | None:
	"""Standard minutes written in a task's text: "(20 min)", "[45 minutes]", "Time: 30 min", "Std 10 min".
	"480-min tracking" or "120 min by noon" is not a time for the task."""
	import re

	m = re.search(r"[(\[]\s*(\d{1,3})\s*min(?:ute)?s?\.?\s*[)\]]|\b(?:std|time|standard|takes)\b(?:\s+(?:time|minutes))?\s*[:=]?\s*(\d{1,3})\s*min",
		text or "", re.I)
	n = int(m.group(1) or m.group(2)) if m else 0
	return n if 1 <= n <= 240 else None


def session_minutes(text: str) -> int:
	"""A task given by a Claude / SK Hub session: the minutes in its text, else 15."""
	return text_minutes(text) or SESSION_MINUTES


def alert_minutes(kind: str) -> int:
	return ALERT_MINUTES.get(kind, 5)


def group_alerts(items: list[dict]) -> tuple[list[dict], list[dict]]:
	"""(real work, one line per alert kind). Alerts keep only the newest copy (latest due / date) and take the kind's
	minutes; a 0-minute kind (noon alerts) is dropped. A copy that repeats shows how many are open.
	Notices (replies to read) are one line "Replies / notices (N)", 2 minutes each, opening the newest."""
	real, groups = [], {}
	for it in items:
		kind = it.get("alert") or alert_kind(it.get("title"))
		if not kind:
			real.append(it)
			continue
		g = groups.setdefault(kind, [])
		g.append(it)
	alerts = []
	for kind, copies in sorted(groups.items(), key=lambda g: g[0] != NOTICE):
		mins = NOTICE_MINUTES * len(copies) if kind == NOTICE else alert_minutes(kind)
		if mins <= 0:
			continue
		newest = max(copies, key=lambda i: (str(i.get("due") or ""), str(i.get("name") or "")))
		title = newest.get("title") or ""
		if kind == NOTICE:
			title = f"Replies / notices ({len(copies)}) · उत्तरे / सूचना"
		elif len(copies) > 1:
			title = f"{title} ({len(copies)} open)"
		alerts.append({**newest, "title": title, "minutes": mins, "alert": kind, "carried": False, "overdue": False,
			"key": f"alert:{kind}"[:140]})
	return real, alerts


def one_per_record(items: list[dict]) -> list[dict]:
	"""SK 10-Dec live (Rahul: the same deal as "🔥 hot" and as "deal"): one line per record. items come sorted, so the line
	with the higher priority stays. A given task on the record takes that place, as it says what to do; two different
	tasks on one record are two pieces of work and both stay. A carried-over line takes today's minutes."""
	out, at = [], {}
	for it in items:
		title = (it.get("title") or "")[:140]
		rec = (it.get("doctype") or "", it.get("name") or "")
		if not rec[1]:
			rec = ("", "", title)
		task = str(it.get("key") or "").startswith("task:")
		have = at.setdefault(rec, [])
		same = next((i for i in have if (out[i].get("title") or "")[:140] == title), None)
		if same is not None:
			if out[same].get("carried") and not it.get("carried"):
				out[same] = {**out[same], "minutes": it.get("minutes")}
			continue
		plain = next((i for i in have if not str(out[i].get("key") or "").startswith("task:")), None)
		if have and not task:
			continue
		if plain is not None:
			out[plain] = it
			continue
		have.append(len(out))
		out.append(it)
	return out


def fill_plan(items: list[dict], cap: int = PLAN_MINUTES) -> list[dict]:
	"""Real work first (carried-over items, then overdue -> customer due date -> money -> age), each with its standard
	minutes, filling `cap` minutes (60 of the 480 stay free); then one line per alert kind if there is room.
	An item too big for what is left is skipped for a smaller one; nothing is padded."""
	real, alerts = group_alerts(items)
	out, used = [], 0
	ordered = one_per_record(sorted(real, key=lambda i: (0 if i.get("carried") else 1, plan_sort_key(i)))) + alerts
	for it in ordered:
		m = max(1, int(it.get("minutes") or 5))
		if used + m > cap:
			continue
		used += m
		out.append({**it, "minutes": m})
	return out


def stale_copies(rows: list[dict]) -> list[str]:
	"""Housekeeping: open alert ToDos of one person, [{name, title, created}] -> the names of older copies of
	the same kind to cancel (the newest stays). AI actions are left to ai_actions."""
	keep_flag = {k: h for k, _p, _m, h in ALERTS}
	groups = {}
	for r in rows:
		kind = alert_kind(r.get("title"))
		if not kind or not keep_flag.get(kind):  # notices and given tasks are never closed here
			continue
		groups.setdefault(kind, []).append(r)
	out = []
	for copies in groups.values():
		copies.sort(key=lambda r: str(r.get("created") or ""))
		out += [r["name"] for r in copies[:-1]]
	return sorted(out)


def days_late(first_planned: str, today: str) -> int:
	from datetime import date

	try:
		a, b = date.fromisoformat(str(first_planned)[:10]), date.fromisoformat(str(today)[:10])
	except ValueError:
		return 0
	return max(0, (b - a).days)


# ---------- score ----------

def score(minutes: float, plan_total: int, plan_done: int, target_pct: float | None) -> int:
	"""0-100 = 40% engagement (minutes / 480) + 30% plan done + 30% month target (SK KPI Target).
	A part with nothing to measure (no plan, no target set) takes the engagement share, so nobody loses for it."""
	eng = min(1.0, float(minutes or 0) / DAY_MINUTES)
	plan = min(1.0, plan_done / plan_total) if plan_total else eng
	target = min(1.0, float(target_pct) / 100.0) if target_pct is not None else eng
	return round(100 * (0.4 * eng + 0.3 * plan + 0.3 * target))


def colour(value: int) -> str:
	return "green" if value >= 80 else "amber" if value >= 50 else "red"


def engagement_pct(minutes: float) -> int:
	return round(min(1.0, float(minutes or 0) / DAY_MINUTES) * 100)


def noon_due(minutes: float, hour: int) -> bool:
	"""12 noon nudge for everyone: under 120 minutes by 12 noon."""
	return hour == 12 and float(minutes or 0) < NOON_MINUTES


# ---------- the 7 AI rules (inputs prepared by time480; each returns actions for one person) ----------

def rule_low_two_days(pcts: list[int], thumb_days: list[bool]) -> dict | None:
	"""(1) Under 50% for the last 2 working days -> person + manager; no thumb on those days either -> HR (Samir)."""
	if len(pcts) < 2 or not all(p < 50 for p in pcts[-2:]):
		return None
	return {"to_hr": not any(thumb_days[-2:]), "pcts": pcts[-2:]}


def rule_noon_twice(noon_misses_week: int) -> bool:
	"""(2) The 2nd 'no calls by noon' in a week -> the manager."""
	return noon_misses_week >= 2


def rule_busy_low_target(eng_week_pct: int, target_pct: float | None) -> bool:
	"""(3) High minutes but low target % -> coaching on the stage where they lose deals."""
	return target_pct is not None and eng_week_pct >= 75 and target_pct < 50


def rule_quote_revised(revisions: dict) -> list[str]:
	"""(4) A quote revised 3+ times -> check the costing with SK. revisions = {first quote: revision count}."""
	return sorted(q for q, n in revisions.items() if n >= 3)


def rule_move_late(late_items: list[dict], free: dict, owner: str) -> list[dict]:
	"""(5) Pending work more than 2 days late -> move it to the team member with the most free minutes."""
	others = sorted(((u, m) for u, m in free.items() if u != owner and m > 0), key=lambda x: -x[1])
	if not others:
		return []
	out = []
	for it in late_items:
		if int(it.get("late") or 0) > LATE_DAYS - 1:
			out.append({**it, "to": others[0][0], "free": others[0][1]})
	return out


def rule_work_book_heavy(work_book_minutes: float, total_minutes: float) -> bool:
	"""(6) Too much Work Book time (over 90 min and over a third of the day) -> do that work in its app screen."""
	return work_book_minutes >= 90 and total_minutes and work_book_minutes / total_minutes > 0.33


def rule_top_pattern(week: dict) -> dict | None:
	"""(7) Weekly top performer: the person with the best average score and their top 3 activities, for the others.
	week = {user: {"score": avg, "acts": {activity: minutes}}}."""
	ranked = sorted(((u, v) for u, v in week.items() if v.get("score")), key=lambda x: -x[1]["score"])
	if len(ranked) < 2:
		return None
	user, v = ranked[0]
	top = [k for k, _m in sorted((v.get("acts") or {}).items(), key=lambda x: -x[1])[:3]]
	return {"user": user, "score": round(v["score"]), "acts": top}
