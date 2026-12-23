"""Agent commission: record the promise, check the claim, and see order profit after it (SK 23-Dec "pl do nesssary
coding", change list Rev0 rows 1-8, formulas sheet 3).

1. Agents are ERPNext Sales Partners (Shraddha adds them with mobile, PAN, bank; sales only pick). Each agent gets a
   Supplier of the same name so the commission can be booked and paid to them (a Journal Entry party).
2. The order screen asks "Any commission?". Yes needs the agent, Fixed Rs or %, the amount, when it is payable and a
   photo / voice note of what was agreed (essential-field gate). Saved on the Sales Order in the standard fields
   sales_partner / commission_rate / total_commission, plus the sk_comm_* fields (they stay editable after submit only
   through SK App, so a promise can be added to an old order).
3. Profit check: sale - cost estimate (approved quote costing) - commission - overhead 18.4% = net. Below SK's minimum
   (5%) the promise is RED. Both % are in SK App Settings.
4. Every promise goes to SK's single PO Approvals list. After SK's Approve the amount is locked; only SK changes it.
5. Claim card: approved, paid, customer received %, due now, TDS 2%, net to pay, order profit. Result in SK's order:
   over approved RED, over max RED, over due HOLD, else OK. SK's Approve makes a draft Journal Entry on the commission
   account (party = agent's Supplier, linked to the Sales Order and its cost centre); Shraddha submits and pays it.
6. Order P&L per order and a CEO list of all orders with commission, RED first.
7. The 7 AM night mail gets lines (no new mail): commission due, commission paid without an order link, promises
   waiting for SK.
"""

import frappe
from frappe import _
from frappe.utils import flt, get_fullname, now_datetime, nowdate

from sk_app import commission_rules as R

MANAGEMENT, ACCOUNTS, SALES = "Management", "Accounts", "Sales"
WAITING, APPROVED, REJECTED = "Waiting SK", "Approved", "Rejected"
AGENT_GROUP = "Commission Agent"
PROMISE_FIELDS = ("sk_commission", "sk_comm_agent", "sk_comm_basis", "sk_comm_value", "sk_comm_amount", "sk_comm_condition")
DEFAULT_CONDITION = "After customer payment, in proportion"


# ---------- setup ----------

def ensure_setup():
	from frappe.custom.doctype.custom_field.custom_field import create_custom_fields

	create_custom_fields({
		"Sales Order": [
			{"fieldname": "sk_comm_section", "fieldtype": "Section Break", "label": "Agent commission (SK App)", "insert_after": "total_commission", "collapsible": 1},
			{"fieldname": "sk_commission", "fieldtype": "Select", "label": "Any commission?", "options": "\nNo\nYes", "allow_on_submit": 1, "insert_after": "sk_comm_section"},
			{"fieldname": "sk_comm_agent", "fieldtype": "Link", "options": "Sales Partner", "label": "Agent", "allow_on_submit": 1, "insert_after": "sk_commission"},
			{"fieldname": "sk_comm_basis", "fieldtype": "Select", "options": "\nFixed\nPercent", "label": "Fixed Rs or %", "allow_on_submit": 1, "insert_after": "sk_comm_agent"},
			{"fieldname": "sk_comm_value", "fieldtype": "Float", "label": "Rs or % as agreed", "allow_on_submit": 1, "insert_after": "sk_comm_basis"},
			{"fieldname": "sk_comm_amount", "fieldtype": "Currency", "label": "Commission Rs (before GST of the order)", "allow_on_submit": 1, "read_only": 1, "insert_after": "sk_comm_value"},
			{"fieldname": "sk_comm_condition", "fieldtype": "Small Text", "label": "When payable", "allow_on_submit": 1, "insert_after": "sk_comm_amount"},
			{"fieldname": "sk_comm_proof", "fieldtype": "Attach", "label": "Photo / voice note of the agreement", "allow_on_submit": 1, "insert_after": "sk_comm_condition"},
			{"fieldname": "sk_comm_col", "fieldtype": "Column Break", "insert_after": "sk_comm_proof"},
			{"fieldname": "sk_comm_status", "fieldtype": "Select", "options": "\nWaiting SK\nApproved\nRejected", "label": "SK approval", "allow_on_submit": 1, "read_only": 1, "insert_after": "sk_comm_col"},
			{"fieldname": "sk_comm_approved", "fieldtype": "Currency", "label": "Approved commission Rs (locked)", "allow_on_submit": 1, "read_only": 1, "insert_after": "sk_comm_status"},
			{"fieldname": "sk_comm_net_pct", "fieldtype": "Percent", "label": "Net profit % after commission (at promise)", "allow_on_submit": 1, "read_only": 1, "insert_after": "sk_comm_approved"},
			{"fieldname": "sk_comm_red", "fieldtype": "Check", "label": "RED: below SK's minimum profit", "allow_on_submit": 1, "read_only": 1, "insert_after": "sk_comm_net_pct"},
		],
		"Sales Partner": [
			{"fieldname": "sk_mobile", "fieldtype": "Data", "options": "Phone", "label": "Mobile", "insert_after": "partner_name"},
			{"fieldname": "sk_pan", "fieldtype": "Data", "label": "PAN (for TDS)", "insert_after": "sk_mobile"},
			{"fieldname": "sk_bank", "fieldtype": "Small Text", "label": "Bank (A/c no, IFSC, name)", "insert_after": "sk_pan"},
			{"fieldname": "sk_supplier", "fieldtype": "Link", "options": "Supplier", "label": "Supplier (to book and pay)", "read_only": 1, "insert_after": "sk_bank"},
		],
		"Journal Entry": [
			{"fieldname": "sk_sales_order", "fieldtype": "Link", "options": "Sales Order", "label": "Sales Order (commission)", "insert_after": "user_remark", "allow_on_submit": 1},
			{"fieldname": "sk_commission_claim", "fieldtype": "Link", "options": "SK Commission Claim", "label": "Commission claim", "insert_after": "sk_sales_order", "read_only": 1},
		],
	}, update=True)
	from frappe.permissions import add_permission, update_permission_property

	for role in ("Accounts Manager", "Accounts User"):  # Shraddha adds the agents; sales only pick (Sales User reads)
		if not frappe.db.exists("Custom DocPerm", {"parent": "Sales Partner", "role": role, "permlevel": 0}):
			add_permission("Sales Partner", role, 0)
		for p in ("read", "write", "create"):
			update_permission_property("Sales Partner", role, 0, p, 1)
	if not frappe.db.exists("Supplier Group", AGENT_GROUP):
		frappe.get_doc({"doctype": "Supplier Group", "supplier_group_name": AGENT_GROUP,
			"parent_supplier_group": "All Supplier Groups"}).insert(ignore_permissions=True)
	_default_accounts()


def _default_accounts():
	s = frappe.get_single("SK App Settings")
	if not s.meta.has_field("comm_account_cabin"):
		return
	company = frappe.db.get_single_value("Global Defaults", "default_company") or "SK Ind Tech Solutions Pvt Ltd"
	abbr = frappe.db.get_value("Company", company, "abbr")
	guess = {"comm_account_cabin": f"Commission (Cabin) - {abbr}", "comm_account_noncabin": f"Commission on Sales - {abbr}",
		"comm_tds_account": f"TDS Payable - {abbr}"}
	changed = False
	for f, acc in guess.items():
		if not s.get(f) and frappe.db.exists("Account", acc):
			s.set(f, acc)
			changed = True
	for f, v in (("comm_min_net_pct", 5), ("comm_overhead_pct", 18.4), ("comm_tds_pct", 2)):
		if not flt(s.get(f)):
			s.set(f, v)
			changed = True
	if changed:
		s.flags.ignore_permissions = True
		s.flags.ignore_mandatory = True
		s.save()


def settings() -> dict:
	s = frappe.get_cached_doc("SK App Settings")
	return {"min_pct": flt(s.get("comm_min_net_pct")) or 5.0, "overhead_pct": flt(s.get("comm_overhead_pct")) or 18.4,
		"tds_pct": flt(s.get("comm_tds_pct")) or 2.0, "acc_cabin": s.get("comm_account_cabin"),
		"acc_noncabin": s.get("comm_account_noncabin"), "acc_tds": s.get("comm_tds_account")}


def _functions(user: str) -> set:
	from sk_app.logins import profile_functions

	if "System Manager" in frappe.get_roles(user):
		return {MANAGEMENT, ACCOUNTS, SALES}
	return set(profile_functions(user))


def _need(user: str, *functions):
	if not _functions(user) & set(functions):
		frappe.throw(_("This screen is for {0}").format(" / ".join(functions)), frappe.PermissionError)


# ---------- agents ----------

def agents() -> list[dict]:
	return frappe.get_all("Sales Partner", fields=["name", "partner_name", "sk_mobile"], order_by="partner_name asc")


def agent_supplier(agent: str) -> str:
	"""The agent's Supplier (made once, group Commission Agent, PAN copied) to book and pay the commission to."""
	sp = frappe.get_doc("Sales Partner", agent)
	if sp.get("sk_supplier") and frappe.db.exists("Supplier", sp.sk_supplier):
		return sp.sk_supplier
	name = frappe.db.get_value("Supplier", {"supplier_name": sp.partner_name or sp.name})
	if not name:
		sup = frappe.get_doc({"doctype": "Supplier", "supplier_name": sp.partner_name or sp.name, "supplier_group": AGENT_GROUP,
			"supplier_type": "Individual"})
		if sup.meta.has_field("pan") and sp.get("sk_pan"):
			sup.pan = sp.sk_pan
		if sup.meta.has_field("mobile_no") and sp.get("sk_mobile"):
			sup.mobile_no = sp.sk_mobile
		sup.insert(ignore_permissions=True)
		name = sup.name
	frappe.db.set_value("Sales Partner", agent, "sk_supplier", name, update_modified=False)
	return name


def on_partner_save(doc, method=None):
	"""Sales Partner after save: the agent's Supplier is ready before any commission is booked."""
	try:
		agent_supplier(doc.name)
	except Exception:
		frappe.log_error(f"SK App commission agent supplier {doc.name}")


# ---------- costs, receipts, payments ----------

def _deal_of_so(so) -> str | None:
	if not frappe.get_meta("Quotation").has_field("crm_deal"):
		return None
	for q in {r.get("prevdoc_docname") for r in so.items if r.get("prevdoc_docname")}:
		deal = frappe.db.get_value("Quotation", q, "crm_deal")
		if deal:
			return deal
	return None


def cost_estimate(deal: str | None, items=None) -> tuple[float, str]:
	"""Cost from the approved quote costing (Design's BOM / price) for the deal; else the items' valuation; else 0."""
	if deal:
		from sk_app.cabin_quote import design_cost

		c = flt(design_cost(deal))
		if c > 0:
			return c, "quote costing"
	val = 0.0
	for r in items or []:
		rate = flt(frappe.db.get_value("Item", r.get("item_code"), "valuation_rate")) if r.get("item_code") else 0
		val += rate * flt(r.get("qty"))
	return (round(val, 2), "item valuation") if val > 0 else (0.0, "not known")


def _commission_accounts() -> list[str]:
	s = settings()
	accs = [a for a in (s["acc_cabin"], s["acc_noncabin"]) if a]
	return accs or frappe.get_all("Account", filters={"account_name": ["like", "%ommission%"], "is_group": 0}, pluck="name")


def booked_cost(so) -> float:
	"""Direct cost booked to the order: purchase bills against it, plus expenses on its project (not commission)."""
	cost = 0.0
	if frappe.db.has_column("Purchase Invoice Item", "sales_order"):
		cost = flt(frappe.db.sql("""select coalesce(sum(i.base_net_amount), 0) from `tabPurchase Invoice Item` i
			join `tabPurchase Invoice` p on p.name = i.parent where p.docstatus = 1 and i.sales_order = %s""", so.name)[0][0])
	elif frappe.db.has_column("Purchase Order Item", "sales_order"):  # bills of POs raised against the order
		cost = flt(frappe.db.sql("""select coalesce(sum(i.base_net_amount), 0) from `tabPurchase Invoice Item` i
			join `tabPurchase Invoice` p on p.name = i.parent join `tabPurchase Order Item` o on o.name = i.po_detail
			where p.docstatus = 1 and o.sales_order = %s""", so.name)[0][0])
	if so.get("project"):
		accs = _commission_accounts() or [""]
		cost += flt(frappe.db.sql("""select coalesce(sum(g.debit - g.credit), 0) from `tabGL Entry` g join `tabAccount` a on a.name = g.account
			where g.is_cancelled = 0 and g.project = %s and a.root_type = 'Expense' and g.voucher_type != 'Purchase Invoice'
			and g.account not in %s""", (so.project, tuple(accs)))[0][0])
	return round(cost, 2)


def received_pct(so) -> float:
	"""Customer money in against the order (advances on the order + paid part of its invoices) / order total."""
	total = flt(so.get("base_rounded_total") or so.get("base_grand_total"))
	if not total:
		return 0.0
	adv = flt(frappe.db.sql("""select coalesce(sum(r.allocated_amount), 0) from `tabPayment Entry Reference` r
		join `tabPayment Entry` p on p.name = r.parent where p.docstatus = 1 and r.reference_doctype = 'Sales Order'
		and r.reference_name = %s""", so.name)[0][0])
	inv = flt(frappe.db.sql("""select coalesce(sum(s.base_grand_total - s.outstanding_amount * s.conversion_rate), 0) from `tabSales Invoice` s
		where s.docstatus = 1 and s.name in (select distinct parent from `tabSales Invoice Item` where sales_order = %s)""", so.name)[0][0])
	return round(min(100.0, (adv + inv) * 100.0 / total), 2)


def paid(so_name: str, drafts: bool = False) -> float:
	"""Commission booked to the order on the commission accounts: submitted (paid / payable), with drafts if asked
	(approved claims not yet submitted by Accounts count against the limit too)."""
	accs = _commission_accounts()
	if not accs:
		return 0.0
	status = "(0, 1)" if drafts else "(1)"
	return round(flt(frappe.db.sql(f"""select coalesce(sum(a.debit - a.credit), 0) from `tabJournal Entry Account` a
		join `tabJournal Entry` j on j.name = a.parent where j.docstatus in {status} and j.sk_sales_order = %s
		and a.account in %s""", (so_name, tuple(accs)))[0][0]), 2)


def _segment_account(so) -> str | None:
	from sk_app.cabin_quote import sk_doc_noncabin

	s = settings()
	try:
		non = sk_doc_noncabin(so)
	except Exception:
		non = False
	return (s["acc_noncabin"] if non else s["acc_cabin"]) or s["acc_cabin"] or s["acc_noncabin"]


# ---------- the promise on the order ----------

def check(sale, cost, commission, transport=0) -> dict:
	s = settings()
	p = R.profit(sale, cost, commission, s["overhead_pct"], transport)
	p["max"] = R.max_commission(sale, cost, s["overhead_pct"], s["min_pct"], transport)
	p["red"] = p["net_pct"] < s["min_pct"]
	p.update({"min_pct": s["min_pct"], "overhead_pct": s["overhead_pct"]})
	return p


def check_quote(quotation: str, basis: str | None, value) -> dict:
	"""Live check on the order sheet before the order exists: sale = the quote before GST, cost = its deal's costing."""
	q = frappe.get_doc("Quotation", quotation)
	sale = flt(q.base_net_total)
	cost, src = cost_estimate(q.get("crm_deal"), q.items)
	out = check(sale, cost, R.commission_amount(basis, value, sale))
	out["cost_source"] = src
	return out


def gate_missing(promise: dict) -> list[tuple[str, str]]:
	MR = {"agent": "एजंट", "basis": "ठराविक रु. किंवा %", "value": "कमिशन रक्कम", "condition": "कधी देय", "proof": "कराराचा फोटो / आवाज नोंद"}
	return [(k, f"{label} / {MR.get(k, '')}") for k, label in R.missing(promise)]


def apply_promise(so, promise: dict | None, user: str) -> dict | None:
	"""On the new (or an old) Sales Order: record the promise. Returns the profit check; RED is shown, never hidden."""
	promise = promise or {}
	ans = (promise.get("any") or "").strip().lower()
	if ans not in ("yes", "no"):
		frappe.throw(_("Please answer: Any commission? Yes / No") + "\n" + "कृपया उत्तर द्या: कमिशन आहे का? होय / नाही", title=_("Data missing"))
	if ans == "no":
		so.sk_commission = "No"
		return None
	gaps = gate_missing(promise)
	if gaps:
		from sk_app import gates

		gates.stop(_("Commission cannot be saved"), gaps)
	if not frappe.db.exists("Sales Partner", promise["agent"]):
		frappe.throw(_("Agent {0} is not in ERPNext. Ask Accounts (Shraddha) to add the agent first.").format(promise["agent"]))
	sale = flt(so.base_net_total)
	amount = R.commission_amount(promise["basis"], promise["value"], sale)
	cost, _src = cost_estimate(_deal_of_so(so), so.items)
	res = check(sale, cost, amount)
	so.update({"sk_commission": "Yes", "sk_comm_agent": promise["agent"], "sk_comm_basis": promise["basis"],
		"sk_comm_value": flt(promise["value"]), "sk_comm_amount": amount, "sk_comm_condition": promise.get("condition") or DEFAULT_CONDITION,
		"sk_comm_proof": promise.get("proof"), "sk_comm_status": WAITING, "sk_comm_approved": 0,
		"sk_comm_net_pct": res["net_pct"], "sk_comm_red": 1 if res["red"] else 0})
	if so.docstatus == 0:  # ERPNext's own fields (calculated again by ERPNext on save)
		so.sales_partner = promise["agent"]
		so.commission_rate = flt(promise["value"]) if promise["basis"] == "Percent" else (round(amount * 100.0 / sale, 6) if sale else 0)
	return res


def after_order_saved(so_name: str):
	"""ERPNext rounds commission_rate x amount; the agreed fixed Rs is kept as it is."""
	d = frappe.db.get_value("Sales Order", so_name, ["sk_commission", "sk_comm_agent", "sk_comm_amount", "sk_comm_basis"], as_dict=True)
	if d and d.sk_commission == "Yes":
		frappe.db.set_value("Sales Order", so_name, {"sales_partner": d.sk_comm_agent, "total_commission": flt(d.sk_comm_amount)},
			update_modified=False)
		_notify_sk(so_name)


def _ceos() -> list[str]:
	from sk_app.store import _users_with_function

	return _users_with_function(MANAGEMENT) or ["Administrator"]


def _notify_sk(so_name: str):
	from sk_app.store import _todo

	so = frappe.db.get_value("Sales Order", so_name, ["customer_name", "sk_comm_amount", "sk_comm_red", "sk_comm_net_pct"], as_dict=True)
	text = (f"{'RED ' if so.sk_comm_red else ''}Commission promise Rs {so.sk_comm_amount:,.0f} on {so_name} ({so.customer_name}): "
		f"net profit {so.sk_comm_net_pct}% after commission. Approve in SK App > PO Approvals.")
	for u in _ceos()[:2]:
		if not frappe.db.exists("ToDo", {"allocated_to": u, "reference_type": "Sales Order", "reference_name": so_name, "status": "Open",
				"description": ["like", "%Commission promise%"]}):
			_todo(u, "Sales Order", so_name, text)


def lock(doc, method=None):
	"""Sales Order validate: after SK's Approve the promise is locked; only SK (Management) changes it."""
	if doc.get("sk_comm_status") != APPROVED or doc.is_new():
		return
	before = doc.get_doc_before_save()
	if not before or before.get("sk_comm_status") != APPROVED:
		return
	if any(str(before.get(f) or "") != str(doc.get(f) or "") for f in PROMISE_FIELDS + ("sales_partner",)) \
			and MANAGEMENT not in _functions(frappe.session.user) and frappe.session.user != "Administrator":
		frappe.throw(_("The commission on {0} is approved by SK and locked. Only SK can change it.").format(doc.name)
			+ "\n" + "कमिशन SK यांनी मंजूर केले आहे; फक्त SK बदलू शकतात.", title=_("Locked"))


def set_promise(user: str, sales_order: str, promise: dict) -> dict:
	"""An old order (item 9) or a change before SK's Approve: the salesperson of the order, Accounts or SK."""
	so = frappe.get_doc("Sales Order", sales_order)
	fns = _functions(user)
	if not (fns & {MANAGEMENT, ACCOUNTS}) and so.owner != user and not so.has_permission("write"):
		frappe.throw(_("Not your order"), frappe.PermissionError)
	if so.get("sk_comm_status") == APPROVED and MANAGEMENT not in fns:
		frappe.throw(_("The commission on {0} is approved by SK and locked. Only SK can change it.").format(so.name), title=_("Locked"))
	res = apply_promise(so, promise, user)
	vals = {f: so.get(f) for f in PROMISE_FIELDS + ("sk_comm_proof", "sk_comm_status", "sk_comm_approved", "sk_comm_net_pct", "sk_comm_red")}
	frappe.db.set_value("Sales Order", so.name, vals)
	_comment(so.name, f"Commission promise {'recorded' if promise.get('any', '').lower() == 'yes' else 'No'} by {get_fullname(user)}"
		+ (f": Rs {so.sk_comm_amount:,.0f} to {so.sk_comm_agent} ({so.sk_comm_condition}); net {so.sk_comm_net_pct}%" if res else ""))
	if res:
		after_order_saved(so.name)
	return {"name": so.name, "check": res}


def _comment(so_name: str, text: str):
	frappe.get_doc({"doctype": "Comment", "comment_type": "Info", "reference_doctype": "Sales Order", "reference_name": so_name,
		"content": text}).insert(ignore_permissions=True)


def decide_promise(user: str, sales_order: str, approve, note: str | None = None, amount=None) -> dict:
	"""SK in PO Approvals: Approve locks the amount (SK may change it here); Reject asks the salesperson again."""
	_need(user, MANAGEMENT)
	so = frappe.db.get_value("Sales Order", sales_order, ["name", "sk_comm_amount", "sk_comm_status", "owner", "customer_name"], as_dict=True)
	if not so or so.sk_comm_status != WAITING:
		frappe.throw(_("{0} has no commission waiting for approval").format(sales_order))
	ok = int(approve or 0) == 1
	final = flt(amount) if (ok and amount not in (None, "") and flt(amount) > 0) else flt(so.sk_comm_amount)
	frappe.db.set_value("Sales Order", sales_order, {"sk_comm_status": APPROVED if ok else REJECTED, "sk_comm_approved": final if ok else 0})
	if ok and final != flt(so.sk_comm_amount):
		frappe.db.set_value("Sales Order", sales_order, {"sk_comm_amount": final, "total_commission": final})
	_comment(sales_order, f"Commission {'approved' if ok else 'rejected'} by {get_fullname(user)}: Rs {final:,.0f}" + (f" · {note}" if note else ""))
	frappe.db.set_value("ToDo", {"reference_type": "Sales Order", "reference_name": sales_order, "status": "Open",
		"description": ["like", "%Commission promise%"]}, "status", "Closed")
	from sk_app.store import _todo

	_todo(so.owner, "Sales Order", sales_order, f"Commission on {sales_order} ({so.customer_name}) "
		+ (f"approved by SK: Rs {final:,.0f} (locked)." if ok else f"rejected by SK{': ' + note if note else ''}. Please talk to SK."))
	return {"name": sales_order, "status": APPROVED if ok else REJECTED, "approved": final if ok else 0}


# ---------- claim card ----------

def card(sales_order: str, claim=None) -> dict:
	"""Everything SK and Accounts need to decide a claim, and the order's profit after commission."""
	so = frappe.get_doc("Sales Order", sales_order)
	s = settings()
	sale = flt(so.base_net_total)
	booked = booked_cost(so)
	est, src = cost_estimate(_deal_of_so(so), so.items)
	cost = booked if booked > 0 else est
	approved = flt(so.get("sk_comm_approved")) if so.get("sk_comm_status") == APPROVED else 0.0
	promised = flt(so.get("sk_comm_amount"))
	done = paid(so.name)
	in_pipe = paid(so.name, drafts=True)
	rec = received_pct(so)
	due = R.due_now(approved, rec, in_pipe)
	mx = R.max_commission(sale, cost, s["overhead_pct"], s["min_pct"])
	amount = flt(claim) if claim not in (None, "") else due
	if not approved:
		result = R.RED_OVER_APPROVED
	elif claim in (None, "") and due <= 0.5:
		result = R.HOLD  # nothing due yet: the customer has not paid enough
	else:
		result = R.claim_result(amount, approved, mx, in_pipe, due)
	pnl = R.profit(sale, cost, max(approved or promised, in_pipe + (amount if claim not in (None, "") else 0)), s["overhead_pct"])
	tds = R.tds(amount, s["tds_pct"])
	return {"sales_order": so.name, "customer": so.customer_name, "agent": so.get("sk_comm_agent"), "status": so.get("sk_comm_status"),
		"condition": so.get("sk_comm_condition"), "proof": so.get("sk_comm_proof"), "sale": sale, "cost": cost,
		"cost_source": "booked" if booked > 0 else src, "booked_cost": booked, "promised": promised, "approved": approved,
		"paid": done, "pending": round(in_pipe - done, 2), "received_pct": rec, "due_now": due, "max_allowed": mx,
		"claim": amount, "tds_pct": s["tds_pct"], "tds": tds, "net_pay": round(amount - tds, 2), "overhead": pnl["overhead"],
		"net_profit": pnl["net"], "net_pct": pnl["net_pct"], "red": pnl["net_pct"] < s["min_pct"], "min_pct": s["min_pct"],
		"result": result, "result_text": R.RESULT_TEXT[result]}


def raise_claim(user: str, sales_order: str, amount, note: str | None = None) -> dict:
	"""The salesperson taps Claim commission: the claim and its check go to SK's PO Approvals."""
	so = frappe.db.get_value("Sales Order", sales_order, ["owner", "sk_comm_status", "sk_comm_agent", "customer_name"], as_dict=True)
	if not so:
		frappe.throw(_("Order {0} not found").format(sales_order))
	if not (_functions(user) & {MANAGEMENT, ACCOUNTS}) and so.owner != user and not frappe.has_permission("Sales Order", "read", sales_order, user=user):
		frappe.throw(_("Not your order"), frappe.PermissionError)
	if so.sk_comm_status != APPROVED:
		frappe.throw(_("The commission on {0} is not approved by SK yet. A claim can be made only after SK approves the promise.").format(sales_order)
			+ "\n" + "SK यांनी कमिशन मंजूर केल्यानंतरच मागणी करता येते.")
	if flt(amount) <= 0:
		frappe.throw(_("Enter the amount to claim") + " / " + "मागणी रक्कम लिहा")
	if frappe.db.exists("SK Commission Claim", {"sales_order": sales_order, "status": WAITING}):
		frappe.throw(_("A claim on {0} is already waiting for SK").format(sales_order))
	c = card(sales_order, amount)
	doc = frappe.get_doc({"doctype": "SK Commission Claim", "sales_order": sales_order, "agent": so.sk_comm_agent, "claim_amount": flt(amount),
		"status": WAITING, "result": c["result_text"][0], "claimed_by": user, "note": note, "approved": c["approved"],
		"paid": c["paid"] + c["pending"], "received_pct": c["received_pct"], "due_now": c["due_now"], "max_allowed": c["max_allowed"],
		"tds": c["tds"], "net_pay": c["net_pay"], "net_profit": c["net_profit"], "net_pct": c["net_pct"]}).insert(ignore_permissions=True)
	from sk_app.store import _todo

	for u in _ceos()[:2]:
		_todo(u, "SK Commission Claim", doc.name, f"Commission claim Rs {flt(amount):,.0f} on {sales_order} ({so.customer_name}): {c['result_text'][0]}. "
			"Decide in SK App > PO Approvals.")
	return {"name": doc.name, "card": c}


def decide_claim(user: str, claim: str, approve, note: str | None = None) -> dict:
	"""SK: Approve makes the draft Journal Entry (Shraddha submits and pays it); Reject closes the claim."""
	_need(user, MANAGEMENT)
	doc = frappe.get_doc("SK Commission Claim", claim)
	if doc.status != WAITING:
		frappe.throw(_("{0} is already {1}").format(claim, doc.status))
	ok = int(approve or 0) == 1
	doc.update({"status": APPROVED if ok else REJECTED, "decided_by": user, "decided_on": now_datetime(), "decision_note": note})
	if ok:
		doc.journal_entry = make_journal(doc)
	doc.flags.ignore_permissions = True
	doc.save()
	frappe.db.set_value("ToDo", {"reference_type": "SK Commission Claim", "reference_name": claim, "status": "Open"}, "status", "Closed")
	from sk_app.store import _todo, _users_with_function

	if ok:
		for u in _users_with_function(ACCOUNTS)[:2]:
			_todo(u, "Journal Entry", doc.journal_entry, f"Commission approved by SK: Rs {doc.claim_amount:,.0f} to {doc.agent} on {doc.sales_order}. "
				f"Check and submit draft {doc.journal_entry} (TDS {doc.tds:,.0f}), then pay Rs {doc.net_pay:,.0f}.")
	if doc.claimed_by:
		_todo(doc.claimed_by, "SK Commission Claim", doc.name, f"Commission claim {doc.name} on {doc.sales_order} "
			+ ("approved by SK; Accounts will pay." if ok else f"rejected by SK{': ' + note if note else ''}."))
	return {"name": doc.name, "status": doc.status, "journal_entry": doc.get("journal_entry")}


def make_journal(claim) -> str:
	"""Draft JE: Dr commission account (order's cost centre / project) · Cr TDS payable · Cr agent (Supplier, payable)."""
	so = frappe.get_doc("Sales Order", claim.sales_order)
	s = settings()
	acc = _segment_account(so)
	if not acc or not s["acc_tds"]:
		frappe.throw(_("Set the commission and TDS accounts in SK App Settings first"))
	supplier = agent_supplier(claim.agent or so.sk_comm_agent)
	payable = frappe.db.get_value("Company", so.company, "default_payable_account")
	cc = next((r.cost_center for r in so.items if r.get("cost_center")), None) or so.get("cost_center") \
		or frappe.db.get_value("Company", so.company, "cost_center")
	amount, tds = flt(claim.claim_amount), flt(claim.tds)
	common = {"cost_center": cc, "project": so.get("project")}
	je = frappe.get_doc({"doctype": "Journal Entry", "voucher_type": "Journal Entry", "company": so.company, "posting_date": nowdate(),
		"sk_sales_order": so.name, "sk_commission_claim": claim.name,
		"user_remark": f"Agent commission {claim.agent} on {so.name} ({so.customer_name}), claim {claim.name}, approved by SK",
		"accounts": [
			{"account": acc, "debit_in_account_currency": amount, **common},
			{"account": s["acc_tds"], "credit_in_account_currency": tds, "cost_center": cc},
			{"account": payable, "party_type": "Supplier", "party": supplier, "credit_in_account_currency": round(amount - tds, 2), "cost_center": cc},
		]})
	from sk_app.store_screens import as_system

	with as_system():
		je.insert(ignore_permissions=True)
	return je.name


# ---------- screens ----------

def my_orders(user: str) -> list[dict]:
	"""Commission screen: the salesperson's own orders with a promise (Accounts / SK: all), each with its card."""
	fns = _functions(user)
	filters = {"docstatus": 1, "sk_commission": "Yes"}
	if not fns & {MANAGEMENT, ACCOUNTS}:
		filters["owner"] = user
	rows = frappe.get_all("Sales Order", filters=filters, pluck="name", order_by="transaction_date desc", limit=100)
	out = []
	for n in rows:
		c = card(n)
		c["claims"] = frappe.get_all("SK Commission Claim", filters={"sales_order": n}, fields=["name", "claim_amount", "status", "journal_entry", "creation"],
			order_by="creation desc")
		for x in c["claims"]:
			x["creation"] = str(x["creation"])[:10]
		out.append(c)
	return out


def open_orders(user: str) -> list[dict]:
	"""Orders without a commission answer yet (old orders, item 9), to add the promise."""
	fns = _functions(user)
	filters = {"docstatus": 1, "status": ["not in", ["Closed", "Cancelled"]], "sk_commission": ["in", ["", None]]}
	if not fns & {MANAGEMENT, ACCOUNTS}:
		filters["owner"] = user
	return [{**r, "transaction_date": str(r.transaction_date)} for r in frappe.get_all("Sales Order", filters=filters,
		fields=["name", "customer_name", "base_net_total", "transaction_date"], order_by="transaction_date desc", limit=60)]


def approvals(user: str) -> dict:
	"""For SK's one PO Approvals list."""
	_need(user, MANAGEMENT)
	promises = []
	for n in frappe.get_all("Sales Order", filters={"docstatus": ["<", 2], "sk_comm_status": WAITING}, pluck="name", order_by="modified asc"):
		so = frappe.db.get_value("Sales Order", n, ["name", "customer_name", "base_net_total", "sk_comm_agent", "sk_comm_basis", "sk_comm_value",
			"sk_comm_amount", "sk_comm_condition", "sk_comm_proof", "sk_comm_net_pct", "sk_comm_red", "owner"], as_dict=True)
		c = card(n)
		promises.append({**so, "by": get_fullname(so.owner), "cost": c["cost"], "cost_source": c["cost_source"], "max_allowed": c["max_allowed"],
			"overhead": c["overhead"], "net_profit": R.profit(c["sale"], c["cost"], so.sk_comm_amount, settings()["overhead_pct"])["net"]})
	claims = []
	for cl in frappe.get_all("SK Commission Claim", filters={"status": WAITING}, fields=["name", "sales_order", "agent", "claim_amount", "claimed_by",
			"note", "creation"], order_by="creation asc"):
		c = card(cl.sales_order, cl.claim_amount)
		claims.append({**cl, "creation": str(cl.creation)[:16], "by": get_fullname(cl.claimed_by), "card": c})
	promises.sort(key=lambda r: (not r["sk_comm_red"], r["name"]))
	claims.sort(key=lambda r: (r["card"]["result"] == R.OK, r["creation"]))
	return {"promises": promises, "claims": claims}


def ceo_list(user: str) -> list[dict]:
	"""Order P&L of every order with a commission, RED first (then HOLD / due, then the rest)."""
	_need(user, MANAGEMENT, ACCOUNTS)
	rows = []
	for n in frappe.get_all("Sales Order", filters={"docstatus": 1, "sk_commission": "Yes"}, pluck="name", order_by="transaction_date desc", limit=300):
		c = card(n)
		rows.append({k: c[k] for k in ("sales_order", "customer", "agent", "status", "sale", "cost", "cost_source", "booked_cost", "promised", "approved",
			"paid", "pending", "received_pct", "due_now", "overhead", "net_profit", "net_pct", "red", "max_allowed")})
	rows.sort(key=lambda r: (not r["red"], not (r["due_now"] > 0), -r["sale"]))
	return rows


def badge(user: str) -> int:
	if MANAGEMENT not in _functions(user):
		return 0
	return frappe.db.count("Sales Order", {"docstatus": ["<", 2], "sk_comm_status": WAITING}) + frappe.db.count("SK Commission Claim", {"status": WAITING})


# ---------- night mail lines (7 AM mail, no new mails) ----------

def night_lines() -> list[str]:
	if not frappe.get_meta("Sales Order").has_field("sk_comm_status"):
		return []
	out = []
	for n in frappe.get_all("Sales Order", filters={"docstatus": 1, "sk_comm_status": APPROVED}, pluck="name", limit=300):
		c = card(n)
		if c["due_now"] > 0.5:
			out.append(f"Commission due: {n} ({c['customer']}) to {c['agent']}: Rs {c['due_now']:,.0f} (customer paid {c['received_pct']:.0f}%)")
	accs = _commission_accounts()
	if accs:
		for j in frappe.db.sql("""select distinct j.name, j.posting_date, j.total_debit from `tabJournal Entry` j join `tabJournal Entry Account` a on a.parent = j.name
				where j.docstatus = 1 and ifnull(j.sk_sales_order, '') = '' and a.account in %s and a.debit > 0 and j.posting_date >= %s""",
				(tuple(accs), frappe.utils.add_days(nowdate(), -90)), as_dict=True):
			out.append(f"Commission paid without order link: {j.name} ({j.posting_date}) Rs {flt(j.total_debit):,.0f}: Accounts to link the Sales Order")
	for so in frappe.get_all("Sales Order", filters={"docstatus": ["<", 2], "sk_comm_status": WAITING}, fields=["name", "customer_name", "sk_comm_amount", "sk_comm_red"]):
		out.append(f"Commission promise waiting for SK: {so.name} ({so.customer_name}) Rs {flt(so.sk_comm_amount):,.0f}{' RED' if so.sk_comm_red else ''}")
	return out
