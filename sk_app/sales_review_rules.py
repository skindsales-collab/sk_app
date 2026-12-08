"""Sales review: funnel, expected orders and daily suggestions (SK 8-Dec: Rakesh's Sales Review home, also SK / Management,
Rushi's team, each salesperson and Aditya). Pure rules (no Frappe), so they are unit tested; sales_review.py reads ERPNext.

Rules from SK: amounts before GST; counted from 1-Oct-2026; Won = Sales Order (by its date); one stage per lead;
call-list (cold) and marketing-list data are never leads."""

from __future__ import annotations

from datetime import date

START = date(2026, 10, 1)
QUOTE_OLD_DAYS = 30           # a quote older than this is expected to close this month
WAIT_BUCKETS = (30, 15, 7)    # open quotes waiting more than N days
SILENT_DAYS = 90              # an A-customer with no order in 90 days is "silent"
# SK 8-Dec monthly order targets (₹), used when SK KPI Target has no row for the person (matched on first name)
TARGETS_BY_NAME = {"rushi": 4500000, "rishikesh": 4500000, "swati": 1500000, "rahul": 1250000, "pranali": 1000000, "aditya": 1670000}


def pct(part, whole) -> int | None:
	return round(part * 100 / whole) if whole else None


def funnel(stages: list) -> list:
	"""stages: [{key, count, value}] in order. Adds keep % (of the previous stage) and drop %."""
	out, prev = [], None
	for s in stages:
		keep = pct(s["count"], prev["count"]) if prev else None
		out.append({**s, "keep": keep, "drop": (100 - keep) if keep is not None else None})
		prev = s
	return out


def win_rate(won: int, lost: int) -> float:
	return won / (won + lost) if (won + lost) else 0.0


def month_of(today: date, quote_date: date | None) -> int:
	"""0 = this month, 1 = next month, 2 = in two months."""
	if quote_date is None:
		return 2
	return 0 if (today - quote_date).days > QUOTE_OLD_DAYS else 1


def expected(deals: list, win: float, reach: float, today: date) -> dict:
	"""deals: [{name, value, quote_date, segment, owner, title}] (open deals). value × win; not quoted also × reach."""
	months = [0.0, 0.0, 0.0]
	seg = {}
	rows, no_value = [], 0
	for d in deals:
		v = float(d.get("value") or 0)
		if v <= 0:
			no_value += 1
			continue
		m = month_of(today, d.get("quote_date"))
		e = v * win * (1 if d.get("quote_date") else reach)
		months[m] += e
		key = d.get("segment") or "Not set"
		seg[key] = seg.get(key, 0.0) + e
		rows.append({**d, "month": m, "expected": e})
	rows.sort(key=lambda r: (r["month"], -r["expected"]))
	return {"months": months, "total": sum(months), "by_segment": seg, "rows": rows, "no_value": no_value}


def thin(months: list, normal: float) -> list:
	"""True per month when the expected orders are below a normal month."""
	return [bool(normal) and m < normal for m in months]


def wait_bucket(days: int) -> int | None:
	for n in WAIT_BUCKETS:
		if days > n:
			return n
	return None


def target_of(full_name: str, kpi_target: float | None) -> float:
	if kpi_target:
		return float(kpi_target)
	first = (full_name or "").strip().split(" ")[0].lower()
	return float(TARGETS_BY_NAME.get(first, 0))


def avg_per_day(counts: list, days: int = 7) -> list:
	"""Trailing average of the last `days` values at each point (fewer at the start)."""
	out = []
	for i in range(len(counts)):
		w = counts[max(0, i - days + 1): i + 1]
		out.append(round(sum(w) / len(w), 1) if w else 0)
	return out


def suggestions(d: dict, limit: int = 5) -> list:
	"""3–5 short actions for the day, owner name first. d keys (all optional):
	not_called [(owner, n)], waiting [(owner, n, value)], behind [(owner, pct)], silent [(owner, customer)],
	thin bool, no_value [(owner, n)], junk_share int."""
	out = []
	for owner, n, value in sorted(d.get("waiting", []), key=lambda x: -x[2])[:2]:
		out.append({"owner": owner, "text": f"follow up {n} quotes waiting over 15 days (₹{value / 1e5:.1f} L)",
			"mr": f"15 दिवसांपेक्षा जुने {n} कोटेशन फॉलो-अप करा (₹{value / 1e5:.1f} L)"})
	for owner, n in sorted(d.get("not_called", []), key=lambda x: -x[1])[:1]:
		out.append({"owner": owner, "text": f"call {n} leads nobody has called yet", "mr": f"अजून कॉल न केलेल्या {n} लीडना कॉल करा"})
	for owner, p in sorted(d.get("behind", []), key=lambda x: x[1])[:1]:
		out.append({"owner": owner, "text": f"only {p}% of this month's order target: review the open deals together",
			"mr": f"या महिन्याच्या ऑर्डर टार्गेटच्या फक्त {p}%: उघड्या डील एकत्र तपासा"})
	for owner, customer in d.get("silent", [])[:1]:
		out.append({"owner": owner, "text": f"visit or call {customer}: no order in 90 days", "mr": f"{customer} ला भेट / कॉल करा: 90 दिवसांत ऑर्डर नाही"})
	for owner, n in sorted(d.get("no_value", []), key=lambda x: -x[1])[:1]:
		out.append({"owner": owner, "text": f"put a value on {n} open deals (they are not in the expected orders)",
			"mr": f"{n} उघड्या डीलची किंमत भरा (ते अपेक्षित ऑर्डरमध्ये नाहीत)"})
	if d.get("thin"):
		out.append({"owner": d.get("thin_owner") or "Sales team", "text": "pipeline too thin for next month: open more deals now",
			"mr": "पुढील महिन्यासाठी पाइपलाइन कमी: आताच जास्त डील उघडा"})
	return out[:limit]
