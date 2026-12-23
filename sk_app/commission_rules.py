"""Agent commission (SK 23-Dec "Approve", change list Rev0 sheet 3): pure sums, no frappe.

All amounts in Rs, before GST. Profit after commission:
    net = sale - direct cost - transport - commission - overhead (overhead = sale x overhead %)
Max commission allowed (keeps SK's minimum net profit):
    max = sale - cost - transport - overhead - sale x min %
Due now (commission only after the customer pays, in proportion):
    due = approved x received %  - already paid
"""

OK, HOLD, RED_OVER_APPROVED, RED_OVER_MAX = "OK", "HOLD", "RED_APPROVED", "RED_MAX"


def _f(x) -> float:
	try:
		return float(x or 0)
	except (TypeError, ValueError):
		return 0.0


def commission_amount(basis: str | None, value, sale) -> float:
	"""Fixed Rs, or % of the sale before GST."""
	v = _f(value)
	return round(_f(sale) * v / 100.0, 2) if (basis or "").lower().startswith(("%", "per")) else round(v, 2)


def profit(sale, cost, commission, overhead_pct, transport=0) -> dict:
	sale, cost, commission, transport = _f(sale), _f(cost), _f(commission), _f(transport)
	overhead = round(sale * _f(overhead_pct) / 100.0, 2)
	net = round(sale - cost - transport - commission - overhead, 2)
	return {"sale": sale, "cost": cost, "transport": transport, "commission": commission, "overhead": overhead, "net": net,
		"net_pct": round(net * 100.0 / sale, 2) if sale else 0.0}


def max_commission(sale, cost, overhead_pct, min_pct, transport=0) -> float:
	sale = _f(sale)
	return round(sale - _f(cost) - _f(transport) - sale * _f(overhead_pct) / 100.0 - sale * _f(min_pct) / 100.0, 2)


def is_red(sale, cost, commission, overhead_pct, min_pct, transport=0) -> bool:
	"""Profit after commission and overhead below SK's minimum %."""
	p = profit(sale, cost, commission, overhead_pct, transport)
	return p["net_pct"] < _f(min_pct)


def due_now(approved, received_pct, paid) -> float:
	return round(max(0.0, _f(approved) * min(max(_f(received_pct), 0.0), 100.0) / 100.0 - _f(paid)), 2)


def tds(amount, tds_pct) -> float:
	return round(_f(amount) * _f(tds_pct) / 100.0, 2)


def claim_result(claim, approved, max_allowed, paid, due) -> str:
	"""SK's order: over approved RED, over max RED, over due HOLD, else OK. `claim` is this claim; the approved and max
	limits cover everything paid so far plus this claim."""
	claim, paid = _f(claim), _f(paid)
	if paid + claim > _f(approved) + 0.5:
		return RED_OVER_APPROVED
	if paid + claim > _f(max_allowed) + 0.5:
		return RED_OVER_MAX
	if claim > _f(due) + 0.5:
		return HOLD
	return OK


RESULT_TEXT = {
	OK: ("OK to pay", "देय करण्यास योग्य"),
	HOLD: ("HOLD: customer has not paid enough yet", "थांबा: ग्राहकाने अजून पुरेसे पैसे दिले नाहीत"),
	RED_OVER_APPROVED: ("RED: claim more than approved", "लाल: मंजूर रकमेपेक्षा जास्त मागणी"),
	RED_OVER_MAX: ("RED: profit below minimum after commission - SK to decide", "लाल: कमिशननंतर नफा किमानपेक्षा कमी - SK ठरवतील"),
}


def missing(promise: dict) -> list[tuple[str, str]]:
	"""Essential fields of a Yes commission promise (EN / MR words are added by the gate)."""
	if (promise.get("any") or "").lower() not in ("yes", "1", "true"):
		return []
	out = []
	if not promise.get("agent"):
		out.append(("agent", "Agent"))
	if (promise.get("basis") or "") not in ("Fixed", "Percent"):
		out.append(("basis", "Fixed Rs or %"))
	if _f(promise.get("value")) <= 0:
		out.append(("value", "Commission amount"))
	if not (promise.get("condition") or "").strip():
		out.append(("condition", "When payable"))
	if not promise.get("proof"):
		out.append(("proof", "Photo / voice note of the agreement"))
	return out
