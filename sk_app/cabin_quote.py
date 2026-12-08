"""Standard cabin quotation (SK 27-Oct-2026: "make all quotations in the app / ERP only, for all cabins; for the same
requirement different users must give the same quote; use the earlier quote as the template").

- One rate card (SK Cabin Rate Card, only SK / System Manager edits it): base Rs per sq ft per cabin type (slabs by
  area), extra height, options, transport, crane, discount limits and terms. price() is the logic from the plan thread
  (cabin-quote/source/cabin_quote.py), unchanged, so the same requirement always gives the same price.
- The salesperson picks type, size, qty, options, km and crane; the price is worked out here and cannot be typed.
- Discount: a salesperson none, the sales manager up to 5 %, above that SK approves (the quote waits without it).
- Cabins outside the rate card (LGSF, modular, containers, very big) go to design; their price is the design team's cost figure (no BOM needed, SK 24-Nov).
- Every quotation keeps the rate card version, the requirement, its own number SK/CAB/26-27/<CUS>-NNN and revision.
- Print format "SK Cabin Quotation" = SK's quote template (header banner, red band, blue bars, navy table).
"""

import json
import math
import os

import frappe
from sk_app.writers import customer as cust_w
from sk_app.writers import lead as lead_w
from frappe import _
from frappe.utils import add_days, cint, flt, formatdate, getdate, nowdate
from sk_app.core.people import is_ceo as _shared_is_ceo

RATE_CARD = "SK Cabin Rate Card"
PRINT_FORMAT = "SK Cabin Quotation"
# service items for the quotation rows when no matching cabin item exists
CABIN_ITEM, OPTION_ITEM, TRANSPORT_ITEM = "SK-CABIN", "SK-CABIN-OPTION", "SK-TRANSPORT"
SERVICE_ITEMS = {CABIN_ITEM: "Standard cabin (as per quotation)", OPTION_ITEM: "Cabin option (as per quotation)",
	TRANSPORT_ITEM: "Transportation / crane (as per quotation)"}

ONES = "Zero One Two Three Four Five Six Seven Eight Nine Ten Eleven Twelve Thirteen Fourteen Fifteen Sixteen Seventeen Eighteen Nineteen".split()
TENS = "_ _ Twenty Thirty Forty Fifty Sixty Seventy Eighty Ninety".split()


def rate_card() -> dict:
	raw = frappe.db.get_single_value(RATE_CARD, "rate_card") if frappe.db.exists("DocType", RATE_CARD) else None
	if raw:
		rc = json.loads(raw)
		rc.setdefault("building", _bundled()["building"])  # card saved before the building section came (27-Oct)
		return rc
	return _bundled()


def _bundled() -> dict:
	with open(os.path.join(os.path.dirname(__file__), "data", "cabin_rate_card_v1.json")) as f:
		return json.load(f)


# ---------- price (same logic as the plan thread's reference) ----------

def _w99(n):
	return ONES[n] if n < 20 else TENS[n // 10] + ("-" + ONES[n % 10] if n % 10 else "")


def words(n: int) -> str:
	parts = []
	for div, name in ((10**7, "Crore"), (10**5, "Lakh"), (1000, "Thousand"), (100, "Hundred")):
		if n >= div:
			parts.append(f"{words(n // div) if div == 10**7 else _w99(n // div)} {name}")
			n %= div
	if n:
		parts.append(_w99(n))
	return " ".join(parts) or "Zero"


def inr(x) -> str:
	s = str(int(round(flt(x))))
	if len(s) > 3:
		head, tail = s[:-3], s[-3:]
		head = ",".join([head[max(0, i - 2):i] for i in range(len(head), 0, -2)][::-1])
		s = head + "," + tail
	return "₹" + s


def ftin(ft: float) -> str:
	f, i = int(ft), round((ft - int(ft)) * 12)
	return f"{f}'" + (f"-{i}\"" if i else "")


DESIGN = "design"


def design_value(deal: str | None) -> float:
	"""The design team's quote value on the deal (before GST, all cabins together). No BOM is needed (SK 24-Nov)."""
	return flt(frappe.db.get_value("CRM Deal", deal, "custom_design_quote_value")) if deal and frappe.get_meta("CRM Deal").has_field("custom_design_quote_value") else 0.0


PRICE_TOO_BIG = ("The price {0} looks wrong (more than 3 times the suggested price, or above Rs 5 crore). Please check the number. / "
	"किंमत {0} चुकीची वाटते (सुचवलेल्या किमतीच्या 3 पटीपेक्षा जास्त किंवा 5 कोटीपेक्षा जास्त). कृपया नंबर तपासा.")
DESIGN_MARGIN = 1.20  # Design prices the cabin at BOM cost + 20% (SK cabin costing rule)


def design_cost(deal: str | None) -> float:
	"""The cabin's cost on a design-priced deal: its ERPNext BOM's total cost x cabins, else the design price less the 20% margin."""
	if not deal or not frappe.db.exists("CRM Deal", deal):
		return 0.0
	d = frappe.db.get_value("CRM Deal", deal, ["custom_bom_no", "custom_cabin_qty"], as_dict=True) if frappe.get_meta("CRM Deal").has_field("custom_bom_no") else {}
	bom = (d or {}).get("custom_bom_no")
	if bom and frappe.db.exists("BOM", bom):
		cost = flt(frappe.db.get_value("BOM", bom, "total_cost"))
		if cost > 0:
			return cost * (cint((d or {}).get("custom_cabin_qty")) or 1)
	return round(design_value(deal) / DESIGN_MARGIN, 2)


def design_spec(req: dict) -> list[str]:
	return [x.strip(" -•\t") for x in str(req.get("spec") or "").splitlines() if x.strip(" -•\t")]


def _design_price(req: dict, rc: dict, value: float) -> dict:
	title, L, W, H = (req.get("title") or "").strip(), flt(req.get("length")), flt(req.get("width")), flt(req.get("height"))
	qty = cint(req.get("qty")) or 1
	if not title:
		frappe.throw(_("Please write what the cabin is (e.g. LGSF office, container cabin)"))
	if L <= 0 or W <= 0:
		frappe.throw(_("Please give the length and width"))
	if not design_spec(req):
		frappe.throw(_("Please write the specification, one line each: it prints on the quotation"))
	if flt(value) <= 0:
		frappe.throw(_("Design has not given the price on this deal yet (Design quote value). Ask design, then make the quote"))
	size = " x ".join(ftin(x) for x in (L, W, H) if x)
	dims = "L x W x H" if H else "L x W"
	line = {"kind": "cabin", "desc": f"{title} {size} ({dims}), as per specification below", "qty": qty, "unit": "No.", "rate": round(flt(value) / qty, 2), "basis": "design price"}
	line["amount"] = line["qty"] * line["rate"]
	from sk_app.quote_learning_rules import spec_key

	return {"lines": [line], "total": line["amount"], "rate_card": rc["version"], "area": L * W, "label": title, "size": size, "qty": qty,
		"spec_key": spec_key(DESIGN, "", title)}


def price(req: dict, rc: dict | None = None, value: float = 0) -> dict:
	"""req: type, length, width, height (ft), qty, options {key: qty}, km, crane, transport. Returns lines + total."""
	rc = rc or rate_card()
	if req.get("type") == DESIGN:
		return _design_price(req, rc, value)
	if req.get("type") not in rc["types"]:
		frappe.throw(_("This cabin type is not in the rate card: send it to design, the price comes from the design team's cost figure"))
	t = rc["types"][req["type"]]
	L, W = flt(req.get("length")), flt(req.get("width"))
	H, qty = flt(req.get("height")) or rc["standard_height_ft"], cint(req.get("qty")) or 1
	if L <= 0 or W <= 0:
		frappe.throw(_("Please give the length and width"))
	if L > 40 or W > 12:
		frappe.throw(_("Over 40 ft long or 12 ft wide in one module: send it to design, the price comes from the design team's cost figure"))
	area = L * W
	if "fixed" in t:
		key = f"{int(L)}x{int(W)}"
		if key not in t["fixed"]:
			frappe.throw(_("{0} has a fixed price only for {1}: send other sizes to design").format(t["label"], ", ".join(t["fixed"])))
		unit, basis = t["fixed"][key], f"fixed price {key}"
	else:
		rate = next(r for upto, r in t["slabs"] if area <= upto)
		rate += max(0.0, H - rc["standard_height_ft"]) * rc["extra_height_per_ft_per_sqft"]
		unit = max(area * rate, t.get("min", 0))
		basis = f"{area:g} sq ft x {inr(rate)}"
	step = rc["round_to"]
	unit = math.ceil(unit / step) * step
	size = f"{ftin(L)} x {ftin(W)} x {ftin(H)}"
	lines = [{"kind": "cabin", "desc": f"{t['label']} {size} (L x W x H), as per specification below", "qty": qty, "unit": "No.", "rate": unit, "basis": basis}]
	for key, n in (req.get("options") or {}).items():
		if not n or key not in rc["options"]:
			continue
		o = rc["options"][key]
		per_cabin = flt(n) if o["unit"] in ("each", "running ft") else (area if n is True or flt(n) == 1 else flt(n))
		lines.append({"kind": "option", "key": key, "desc": o["label"], "qty": per_cabin * qty,
			"unit": {"each": "No.", "running ft": "Rft"}.get(o["unit"], "Sq ft"), "rate": o["rate"]})
	tr = rc["transport"]
	km = flt(req.get("km"))
	trip = tr["upto_20ft"] if L <= 20 else tr["upto_40ft"]
	trip += max(0.0, km - tr["free_km"]) * tr["extra_per_km_per_cabin"]
	# SK 21-Nov: transport never comes into a standard quote by itself; only when sales ticks it
	if req.get("transport") is True or str(req.get("transport")) in ("1", "true"):  # SK 21-Nov: optional, only when ticked
		lines.append({"kind": "transport", "desc": f"Transportation from our Talegaon plant to your site ({km:g} km)", "qty": qty, "unit": "Trip", "rate": round(trip)})
	if req.get("crane"):
		lines.append({"kind": "transport", "desc": "Hydra / crane for unloading and placing at site", "qty": qty, "unit": "Trip", "rate": tr["crane_per_trip"]})
	for ln in lines:
		ln["amount"] = ln["qty"] * ln["rate"]
	total = sum(ln["amount"] for ln in lines)
	from sk_app.quote_learning_rules import band, spec_key

	similar = band(area, t.get("slabs"), f"{int(L)}x{int(W)}" if "fixed" in t else None)  # SK 27-Nov: corrections learn per type + size slab
	return {"lines": lines, "total": total, "rate_card": rc["version"], "area": area, "label": t["label"], "size": size, "qty": qty,
		"spec_key": spec_key(req["type"], similar)}


def options(user: str | None = None) -> dict:
	"""For the app's quote screen: cabin types, options, limits."""
	rc = rate_card()
	return {"version": rc["version"], "types": [{"key": k, "label": v["label"], "sizes": list(v.get("fixed", {}))} for k, v in rc["types"].items()],
		"options": [{"key": k, "label": v["label"], "unit": v["unit"], "rate": v["rate"]} for k, v in rc["options"].items()],
		"design_types": rc.get("design_price_types", []), "height": rc["standard_height_ft"], "max_discount": max_discount(user) if user else 0,
		"terms": rc["terms"], "top": top_options(rc)}


def top_options(rc: dict | None = None, n: int = 4) -> list:
	"""SK 3-Dec "approve" (D): the extras used most in the last year's quotes are shown first; the rest go under More."""
	rc = rc or rate_card()
	got = frappe.cache().get_value("sk_cabin_top_options")
	if got is None:
		since = frappe.utils.add_days(frappe.utils.nowdate(), -365)
		count = {k: frappe.db.count("Quotation Item", {"description": ["like", f"{v['label'][:40]}%"], "docstatus": ["<", 2],
			"creation": [">=", since]}) for k, v in rc["options"].items()}
		got = sorted(rc["options"], key=lambda k: (-count[k], list(rc["options"]).index(k)))
		frappe.cache().set_value("sk_cabin_top_options", got, expires_in_sec=86400)
	return [k for k in got if k in rc["options"]][:n]


# ---------- who may give a discount ----------

def max_discount(user: str) -> float:
	from sk_app.day_report import _team

	rc = rate_card()
	if _shared_is_ceo(user):
		return 100.0
	if _team(user):
		return flt(rc["discount"].get("sales_manager_pct"))
	return flt(rc["discount"].get("salesperson_pct"))


# ---------- the quotation ----------

def hsn_fields(like: str | None = None) -> dict:
	"""India Compliance makes the HSN / SAC code mandatory on items: use the one SK's cabins already carry."""
	if not frappe.get_meta("Item").has_field("gst_hsn_code"):
		return {}
	hsn = (like and frappe.db.get_value("Item", like, "gst_hsn_code")) \
		or frappe.db.get_value("Item", {"item_code": ["like", "Prod-%"], "gst_hsn_code": ["is", "set"]}, "gst_hsn_code") \
		or frappe.db.get_value("Item", {"gst_hsn_code": ["is", "set"]}, "gst_hsn_code")
	return {"gst_hsn_code": hsn} if hsn else {}


def ensure_setup():
	"""Rate card, custom fields on Quotation, service items and the print format (on migrate)."""
	if not frappe.db.exists("DocType", "Quotation"):
		return
	if frappe.db.exists("DocType", RATE_CARD) and not frappe.db.get_single_value(RATE_CARD, "rate_card"):
		rc = _bundled()
		doc = frappe.get_single(RATE_CARD)
		doc.version, doc.rate_card, doc.note = rc["version"], json.dumps(rc, indent=1, ensure_ascii=False), rc.get("note")
		doc.flags.ignore_permissions = True
		doc.save()
	elif frappe.db.exists("DocType", RATE_CARD) and "building" not in json.loads(frappe.db.get_single_value(RATE_CARD, "rate_card")):
		doc = frappe.get_single(RATE_CARD)  # SK's PUF/EPS building calculator (27-Oct) joins the same card, so SK edits one place
		rc = json.loads(doc.rate_card)
		rc["building"] = _bundled()["building"]
		doc.rate_card = json.dumps(rc, indent=1, ensure_ascii=False)
		doc.flags.ignore_permissions = True
		doc.save()
	from frappe.custom.doctype.custom_field.custom_field import create_custom_fields

	create_custom_fields({"Quotation": [
		{"fieldname": "sk_quote_ref", "label": "SK Quote No.", "fieldtype": "Data", "insert_after": "party_name", "read_only": 1, "in_list_view": 1},
		{"fieldname": "sk_rev", "label": "Revision", "fieldtype": "Int", "insert_after": "sk_quote_ref", "read_only": 1},
		{"fieldname": "sk_rate_card", "label": "Rate card version", "fieldtype": "Data", "insert_after": "sk_rev", "read_only": 1},
		{"fieldname": "sk_discount_pct", "label": "Discount asked %", "fieldtype": "Percent", "insert_after": "sk_rate_card", "read_only": 1},
		{"fieldname": "sk_discount_status", "label": "Discount status", "fieldtype": "Select", "options": "\nRequested\nApproved\nRejected",
			"insert_after": "sk_discount_pct", "read_only": 1},
		{"fieldname": "sk_cabin_request", "label": "Cabin requirement", "fieldtype": "Code", "options": "JSON", "insert_after": "sk_discount_status",
			"read_only": 1, "hidden": 1},
	]}, update=True)
	group = frappe.db.get_value("Item Group", {"is_group": 0, "name": ["like", "%Service%"]}) or frappe.db.get_value("Item Group", {"is_group": 0})
	from sk_app.writers.item import get_or_make

	for code, name in SERVICE_ITEMS.items():
		if group:
			get_or_make(code, name, group=group)
	# SK 23-Nov: the code is the master for the approved quote format too (written on every migrate, never left edited)
	values = {"doc_type": "Quotation", "custom_format": 1, "print_format_type": "Jinja", "html": "{{ sk_cabin_quote_html(doc) }}",
		"margin_top": 0, "margin_bottom": 15, "margin_left": 0, "margin_right": 0, "disabled": 0}
	if frappe.db.exists("Print Format", PRINT_FORMAT):
		frappe.db.set_value("Print Format", PRINT_FORMAT, values)
	else:
		frappe.get_doc({"doctype": "Print Format", "name": PRINT_FORMAT, "module": "SK App", "standard": "No", **values}).insert(ignore_permissions=True)
	from sk_app.tax_invoice import _set_default

	_set_default("Quotation", PRINT_FORMAT)
	from sk_app import quote_learning

	quote_learning.ensure_field()  # SK 21-Nov: doctype-level (ERPNext reads it), never over a chosen default
	from sk_app import building_quote

	building_quote.ensure_setup()


def _cabin_item(rc: dict, typ: str, L: float, W: float) -> str:
	"""The matching Prod-00xx size variant when ERPNext has one, else the template-free service item."""
	for prefix in rc["types"][typ].get("items", []):
		hit = frappe.db.get_value("Item", {"name": ["like", f"{prefix}-{L:g}ft x {W:g}ft%"], "has_variants": 0, "disabled": 0})
		if hit:
			return hit
	return CABIN_ITEM


def _cust_code(customer: str) -> str:
	name = frappe.db.get_value("Customer", customer, "customer_name") or customer
	letters = "".join(w[0] for w in name.replace("-", " ").split() if w[:1].isalpha()).upper()
	return (letters or name[:3].upper())[:3].ljust(3, "X")


def _fy() -> str:
	d = getdate(nowdate())
	y = d.year if d.month >= 4 else d.year - 1
	return f"{str(y)[2:]}-{str(y + 1)[2:]}"


def _new_ref(customer: str, kind: str = "CAB") -> str:
	base = f"SK/{kind}/{_fy()}/{_cust_code(customer)}-"
	n = frappe.db.count("Quotation", {"sk_quote_ref": ["like", base + "%"]}) + 1
	ref = f"{base}{n:03d}"
	while frappe.db.exists("Quotation", {"sk_quote_ref": ref}):
		n += 1
		ref = f"{base}{n:03d}"
	return ref


def open_quotes(customer: str) -> list[dict]:
	"""Open cabin quotes of this customer (offer to revise instead of making a new one)."""
	return frappe.get_all("Quotation", filters={"quotation_to": "Customer", "party_name": customer, "docstatus": ["<", 2],
		"status": ["not in", ["Ordered", "Lost", "Expired"]], "sk_quote_ref": ["is", "set"]},
		fields=["name", "sk_quote_ref", "sk_rev", "grand_total", "net_total", "transaction_date", "docstatus"], order_by="creation desc")


def _customer_for(user: str, deal=None, lead=None, customer=None) -> tuple[str, str | None]:
	from sk_app import crm, erp_flow

	if lead and not deal:
		crm._check("CRM Lead", lead, "write")
		seg = frappe.db.get_value("CRM Lead", lead, "sk_segment") if frappe.get_meta("CRM Lead").has_field("sk_segment") else None
		deal, reason = lead_w._to_deal(user, lead, seg)
		if not deal:
			frappe.throw(reason)
	if deal:
		return cust_w.make_customer(user, deal)["name"], deal
	if customer and frappe.db.exists("Customer", customer):
		return customer, None
	frappe.throw(_("Open the lead or deal to make its quotation"))


def make(user: str, req: dict, deal=None, lead=None, customer=None, discount_pct=0, revise=None, contact=None) -> dict:
	"""Make (or revise) the cabin quotation. The price comes from the rate card only."""
	frappe.flags.sk_quote_in_hand = True  # no design / AI quote for a deal quoted here (quote_pickup)
	rc = rate_card()
	ref = deal or (frappe.db.get_value("CRM Deal", {"lead": lead}) if lead else None)
	p = price(req, rc, design_value(ref))  # the design price is read from the deal here, never taken from the screen
	customer, deal = _customer_for(user, deal, lead, customer)
	disc = max(0.0, flt(discount_pct))
	allowed = max_discount(user)
	# SK 27-Nov: the salesperson may type a corrected amount (before GST) in place of the suggested one; lower = checked like a discount
	from sk_app import quote_learning as QL
	from sk_app.quote_learning_rules import below_pct

	corrected = flt(req.get("corrected"))
	calc, why = None, None
	if corrected > 0:
		from sk_app.quote_learning_rules import price_too_big

		if price_too_big(corrected, p["total"]):  # SK 8-Dec live: a 10-digit phone number came in as the price
			frappe.throw(PRICE_TOO_BIG.format(inr(corrected)), title=_("Check the price"))
		if disc:
			frappe.throw(_("Give either a corrected amount or a discount %, not both"))
		calc = QL.apply(p, corrected)
		below = below_pct(p["total"], corrected)
		if below > allowed:  # waits for SK; the quote keeps the suggested amount until SK approves
			why = f"Corrected amount {inr(corrected)} asked, {below:g}% below the suggested {inr(p['total'])} (your limit {allowed:g}%)"
		if req.get("type") == DESIGN:  # SK 8-Dec: below the cost waits for SK whatever the person's limit
			from sk_app.quote_learning_rules import below_cost_reason

			why = below_cost_reason(corrected, design_cost(ref)) or why
	old = frappe.get_doc("Quotation", revise) if revise else None
	if old and old.party_name != customer:
		frappe.throw(_("That quotation is for another customer"))
	rows = []
	main = CABIN_ITEM if req["type"] == DESIGN else _cabin_item(rc, req["type"], flt(req["length"]), flt(req["width"]))
	for ln in p["lines"]:
		code = main if ln["kind"] == "cabin" else OPTION_ITEM if ln["kind"] == "option" else TRANSPORT_ITEM
		rows.append({"item_code": code, "qty": ln["qty"], "rate": ln["rate"], "description": ln["desc"],
			"uom": "Nos" if ln["unit"] in ("No.", "Trip") else None})
	for r in rows:
		if not r["uom"]:
			r.pop("uom")
	if calc and not why:
		QL.set_cabin_rate(rows, main, calc["corrected_rate"])
	need_ok = disc > allowed or bool(why)
	from sk_app.writers import quotation as qw  # the one Quotation writer (linear flow map, Flow 1 step 6)

	doc = qw.write(user, customer=customer, items=rows, deal=deal, kind="CAB", terms=_terms(rc),
		valid_days=cint(rc["terms"].get("validity_days")) or 15, revise=revise, contact=contact, extra={
			"sk_rate_card": rc["version"], "sk_cabin_request": json.dumps(req), "sk_discount_pct": disc,
			"additional_discount_percentage": 0 if need_ok else disc, "apply_discount_on": "Net Total", "sk_corrected_amount": corrected or 0,
			"sk_discount_status": "Requested" if need_ok else ("Approved" if disc else "")})
	_after_make(user, doc, req, p, rc, calc, why, disc, need_ok)
	return {"name": doc.name, "ref": doc.sk_quote_ref, "rev": doc.sk_rev, "net_total": doc.net_total, "grand_total": doc.grand_total,
		"discount_waiting": need_ok, "pdf": _pdf(doc.name), "rate_card": rc["version"], "corrected": calc}


def _after_make(user, doc, req, p, rc, calc, why, disc, need_ok):
	"""Approval ask, and the correction kept against the specification (SK 27-Nov)."""
	from sk_app import quote_learning as QL

	if need_ok:
		_ask_discount(user, doc, None if why else disc, why)
	if calc:
		QL.record(user, doc, req, p, calc, teaches=_shared_is_ceo(user), rc=rc)  # SK's own correction teaches at once
	elif doc.name:
		QL.set_status(doc.name, "Not used")  # revised back to the rate card: the older correction no longer stands


def _terms(rc: dict) -> str:
	t = rc["terms"]
	return "<br>".join([f"Prices are in INR and exclude GST. GST @ {t['gst_pct']}% is charged extra.", f"Payment: {t['payment']}.",
		f"Delivery: {t['delivery']}.", f"Validity: {t['validity_days']} days from the date of this quotation.",
		f"Price as per SK standard rate card {rc['version']}."])


def _pdf(name: str) -> str:
	return f"/api/method/frappe.utils.print_format.download_pdf?doctype=Quotation&name={name}&format={PRINT_FORMAT.replace(' ', '%20')}"


def _deal_to_quotation(deal: str):
	"""Lead status flow (SK 27-Oct): the deal moves to Quotation."""
	if not frappe.db.exists("DocType", "CRM Deal Status"):
		return
	status = next((s for s in frappe.get_all("CRM Deal Status", pluck="name") if "quot" in s.lower() or "proposal" in s.lower()), None)
	if status:
		frappe.db.set_value("CRM Deal", deal, "status", status)
		from sk_app.lead_follow import safe_follow

		safe_follow(deal)  # SK 24-Nov: written without the deal's save, so the lead is told here


def _bosses() -> list[str]:
	from sk_app.logins import profile_functions

	return [u for u in frappe.get_all("SK App User", filters={"enabled": 1}, pluck="user") if "Management" in profile_functions(u)]


def _ask_discount(user: str, doc, disc: float | None, why: str | None = None):
	what = f"Discount {disc:g}% asked on {doc.sk_quote_ref} ({doc.customer_name}, {inr(doc.net_total)} before discount)" if disc is not None \
		else f"Approval needed on {doc.sk_quote_ref} ({doc.customer_name}, {inr(doc.net_total)}): {why}"
	for boss in _bosses():
		frappe.get_doc({"doctype": "ToDo", "allocated_to": boss, "assigned_by": user, "reference_type": "Quotation", "reference_name": doc.name,
			"priority": "High", "date": nowdate(), "description": f"{what}. Approve or reject in the app: Quote discounts."}).insert(ignore_permissions=True)


def discount_requests(user: str) -> list[dict]:
	_boss_only(user)
	rows = frappe.get_all("Quotation", filters={"sk_discount_status": "Requested", "docstatus": 0},
		fields=["name", "sk_quote_ref", "customer_name", "net_total", "sk_discount_pct", "owner", "transaction_date"], order_by="creation desc")
	for r in rows:  # building quotes: why SK must look (margin / discount per sq ft)
		r["why"] = frappe.db.get_value("ToDo", {"reference_type": "Quotation", "reference_name": r.name, "status": "Open"}, "description") or ""
	return rows


def decide_discount(user: str, quotation: str, ok: int) -> dict:
	_boss_only(user)
	doc = frappe.get_doc("Quotation", quotation)
	if doc.sk_discount_status != "Requested" or doc.docstatus != 0:
		frappe.throw(_("No discount is waiting on this quotation"))
	from sk_app import quote_learning as QL

	if cint(ok) and flt(doc.get("sk_corrected_amount")):  # SK 27-Nov: a corrected amount SK approved goes into the cabin rate
		_apply_correction(doc)
		doc.sk_discount_status = "Approved"
	elif cint(ok):
		if flt(doc.sk_discount_pct):
			doc.additional_discount_percentage = flt(doc.sk_discount_pct)
			doc.apply_discount_on = "Net Total"
		doc.sk_discount_status = "Approved"
	else:
		doc.sk_discount_status = "Rejected"
	doc.flags.ignore_permissions = True
	doc.save()
	for td in frappe.get_all("ToDo", filters={"reference_type": "Quotation", "reference_name": quotation, "status": "Open"}, pluck="name"):
		frappe.db.set_value("ToDo", td, "status", "Closed")
	QL.set_status(doc.name, "Teaching" if cint(ok) else "Not used")  # SK 27-Nov: only what SK approved (or an order) teaches
	return {"name": doc.name, "status": doc.sk_discount_status, "grand_total": doc.grand_total}


def _apply_correction(doc):
	"""Cabin rows take the rate that makes the quote total equal the corrected amount; options and transport stay."""
	from sk_app.quote_learning_rules import correction_rate

	cabin = [d for d in doc.items if d.item_code not in (OPTION_ITEM, TRANSPORT_ITEM)]
	lines = [{"kind": "cabin" if d in cabin else "other", "amount": flt(d.qty) * flt(d.rate)} for d in doc.items]
	try:
		rate = correction_rate(lines, flt(doc.sk_corrected_amount), sum(cint(d.qty) for d in cabin))
	except ValueError:
		frappe.throw(_("The corrected amount must be more than the options and transport together"))
	for d in cabin:
		d.rate = rate


def _boss_only(user: str):
	from sk_app.logins import profile_functions

	if user != "Administrator" and "Management" not in profile_functions(user) and "System Manager" not in frappe.get_roles(user):
		frappe.throw(_("Only SK approves a bigger discount"), frappe.PermissionError)


# ---------- the print (SK's quote template) ----------

SPEC = [
	"Structure: GI / MS base frame on 150 mm legs; floor / door sill 250 mm above ground; no steps.",
	"Walls: outside 0.9 mm MS corrugated (trapezoidal, vertical rib) sheet; inside MDF / board finish on GI sections.",
	"Roof: two-side slope, ridge 150 mm above eaves, corrugated sheet; clear internal height 2340 mm.",
	"Floor: 18 mm cement fibre board on base frame.",
	"Door: MS frame door clad in the same corrugated sheet, L-drop (lever) handle with lock and SS aldrop with padlock hasp.",
	"Windows: aluminium sliding windows with grill and mesh; 150 mm sajja above every door and window.",
	"Electrical: concealed wiring with MCB, LED lights, fan and 5/15 A sockets as per drawing; AC (if any) high on the back wall.",
	"Painting: epoxy primer + PU / epoxy finish; colours as RAL numbers to be confirmed by you.",
]
SK_SCOPE = [
	"Customer drawing (GA) for your approval before manufacturing.",
	"Manufacturing at our Talegaon plant, painting and pre-dispatch inspection.",
	"Transportation to your site as per the price schedule.",
	"Placing the cabin on your prepared base and electrical handover.",
]
CUST_SCOPE = [
	"Level, compacted ground or plinth / concrete blocks at the location, ready before delivery.",
	"Clear access for the truck and crane up to the placing point.",
	"Incoming power supply up to the cabin MCB; water and drain lines (for toilets).",
	"Unloading crane / hydra, unless included in the price schedule.",
	"Any local permissions, union / Mathadi charges.",
]
EXCL = [
	"Air conditioner units, furniture and other items not listed in the price schedule.",
	"Civil work, foundation, plinth, earthing pit and external cabling.",
	"Any change after drawing approval will be charged extra.",
]
# SK 21-Nov checker: machine shifting quotes carry SK scope, customer scope and exclusions (standard text, machine-shifting SOP)
MS_SK_SCOPE = [
	"Joint site survey, method statement and lifting plan.",
	"Match-marking, tagging and photo record of every machine.",
	"Draining of oils / coolant and capping of open pipes (please provide empty oil barrels for removing the oil).",
	"Electrical disconnection by our electrician (you isolate at source) and reconnection after placement.",
	"Mechanical dismantling into transportable sub-assemblies, lifting, loading, shifting and unloading.",
	"Placement, re-assembly, levelling and power-on.",
	"All manpower, supervision, tools, tackles and consumables in our scope.",
]
MS_CUST_SCOPE = [
	"Crane: your plant EOT crane with suitable wire ropes where available; mobile crane as per the price schedule.",
	"Power: isolation at source, power supply for our tools, and power / air / coolant line extension at the new place.",
	"Permissions: permits, gate passes and any local / union charges.",
	"Area clear: access route and working area cleared, foundation ready and cured with anchors and grouting.",
	"Oils, coolant and damaged seals / hoses; application or OEM engineer for trials / calibration if needed.",
]
MS_EXCL = [
	"Civil, structural and fabrication work; cabling beyond the machine panel.",
	"Repair or replacement parts, OEM engineer charges and production trials.",
	"Transit insurance, unless quoted.",
	"Some parts are not designed for dismantling (sheet-metal ducts, insulation covers, old fasteners) and may get damaged; their replacement is extra at actual.",
]
CSS = """
.print-format{margin-top:45mm !important;margin-bottom:14mm !important;margin-left:7mm !important;margin-right:7mm !important;padding:0 !important}
body[onload]{padding:2mm 0 0 0 !important;margin:0 !important}
body[onload] .print-format{padding:0 !important;margin:0 !important;min-height:0 !important;max-width:none !important}
.skq{font-family:'Liberation Sans',Arial,sans-serif;font-size:9.6pt;color:#222}
.skq .hdr{width:100%}
.skq .band{background:#C82030;color:#fff;font-weight:bold;text-align:center;padding:5px;font-size:10.5pt}
.skq .addr td{border:0;vertical-align:top;padding:2px}
.skq .k{font-style:italic;color:#777;width:95px;display:inline-block}
.skq .subj{color:#1D4F86;font-weight:bold;font-size:11pt;margin:10px 0 4px}
.skq .bar{background:#2A6EB4;color:#fff;font-weight:bold;padding:4px 6px;margin:12px 0 4px;text-transform:uppercase}
.skq table.p{border-collapse:collapse;width:100%;table-layout:fixed}
.skq table.p th{background:#2A6EB4;color:#fff;padding:4px;text-align:center}
.skq table.p td{border:1px solid #BFBFBF;padding:4px;word-wrap:break-word}
.skq table.p .n{white-space:nowrap}
.skq .c{text-align:center}.skq .r{text-align:right}.skq .b{font-weight:bold}
.skq tr.tot td{background:#FFF2CC;font-weight:bold}.skq tr.gst td{background:#F2F2F2;font-weight:bold}
.skq .words{color:#1D4F86;font-weight:bold;font-style:italic;margin:5px 0}
.skq ol{margin:2px 0 2px 22px;padding:0}.skq li{margin:2px 0}
"""


def _esc(x) -> str:
	return frappe.utils.escape_html(str(x or ""))


CABIN_PHONES = "+91 84325 33555 / +91 84858 33365"  # SK 16-Nov: the cabin sales numbers on every cabin quote
# SK 21-Nov: wide description, narrow number columns (descriptions were wrapping word by word)
COLS = "<colgroup><col style='width:5%'><col style='width:53%'><col style='width:7%'><col style='width:7%'><col style='width:14%'><col style='width:14%'></colgroup>"


def _root_group(group: str | None) -> str | None:
	"""The top group under All Customer Groups (Cabin, Non-Cabin, Commercial ...)."""
	seen = set()
	while group and group not in seen:
		seen.add(group)
		parent = frappe.db.get_value("Customer Group", group, "parent_customer_group")
		if not parent or parent == "All Customer Groups":
			return group
		group = parent
	return group


def _deal_of(doc) -> str | None:
	"""The CRM deal behind a quote / order / invoice / challan (directly, through the customer or the linked documents)."""
	deal = doc.get("crm_deal")
	if deal:
		return deal
	for d in doc.get("items") or []:
		for dt, field in (("Quotation", "prevdoc_docname"), ("Sales Order", "sales_order"), ("Sales Order", "against_sales_order")):
			name = d.get(field)
			if not name:
				continue
			if dt == "Quotation" and frappe.db.exists("Quotation", name):
				deal = frappe.db.get_value("Quotation", name, "crm_deal")
			elif dt == "Sales Order" and frappe.db.exists("Sales Order", name):
				q = frappe.db.get_value("Sales Order Item", {"parent": name, "prevdoc_docname": ["is", "set"]}, "prevdoc_docname")
				deal = frappe.db.get_value("Quotation", q, "crm_deal") if q else None
			if deal:
				return deal
	return None


def _customer_deal(doc) -> str | None:
	party = doc.get("party_name") if doc.get("quotation_to", "Customer") == "Customer" else None
	party = party or doc.get("customer")
	if party and frappe.get_meta("Customer").has_field("crm_deal"):
		return frappe.db.get_value("Customer", party, "crm_deal")
	return None


def _segment_of(deal: str | None) -> str | None:
	from sk_app import segments

	if deal and frappe.db.exists("CRM Deal", deal) and frappe.get_meta("CRM Deal").has_field("sk_main_segment"):
		seg = frappe.db.get_value("CRM Deal", deal, "sk_main_segment")
		return seg if seg in (segments.NON_CABIN, segments.CABIN) else None
	return None


def is_noncabin(doc) -> bool:
	"""Machine-shifting header (True) or cabin header (False). SK 23-Nov checker: the customer group decides when it is
	under Cabin or Non-Cabin; when it says nothing (empty, Commercial, Government, Individual, Non Profit) the deal's
	segment decides, then the items, then the customer's deal; cabin only when nothing tells."""
	from sk_app import print_rules, segments

	root = _root_group(_group(doc))
	if root == segments.NON_CABIN:
		return True
	if root == segments.CABIN:
		return False
	seg = _segment_of(_deal_of(doc))  # the document's own deal (quote, or the quote behind the order / invoice)
	if seg:
		return seg == segments.NON_CABIN
	by_items = print_rules.items_noncabin([{"item_code": d.get("item_code"), "item_name": d.get("item_name"), "hsn": d.get("gst_hsn_code")}
		for d in doc.get("items") or []])
	if by_items is not None:
		return by_items
	return _segment_of(_customer_deal(doc)) == segments.NON_CABIN  # the customer's first deal, last


def sk_doc_noncabin(doc) -> bool:
	"""Jinja method for the SK print formats (same header choice as the quote)."""
	return bool(doc) and doc.get("doctype") != "Purchase Order" and is_noncabin(doc)


def _group(doc) -> str | None:
	group = doc.get("customer_group")
	if not group:
		party = doc.get("party_name") if doc.get("quotation_to", "Customer") == "Customer" else None
		party = party or doc.get("customer")
		group = frappe.db.get_value("Customer", party, "customer_group") if party else None
	return group


def salutation(doc) -> tuple[str, str]:
	"""SK 21-Nov checker: the contact's name with Sir (Mr.) or Madam (Mrs. / Ms. / Miss), never "Sir / Madam".
	Returns (name with Sir / Madam or "", "Sir" / "Madam") for the To block and "Dear ...,"."""
	import re

	raw = (doc.get("contact_display") or "").strip()
	title = ""
	if doc.get("contact_person"):
		c = frappe.db.get_value("Contact", doc.contact_person, ["salutation", "gender"], as_dict=True) or {}
		title = (c.get("salutation") or "") + " " + (c.get("gender") or "")
	m = re.match(r"^(mr|mrs|ms|miss|dr|shri|smt)\.?\s+", raw, re.I)
	if m:
		title = m.group(1) + " " + title
		raw = raw[m.end():]
	madam = bool(re.search(r"\b(mrs|ms|miss|smt|madam|female)\b", title, re.I))
	word = "Madam" if madam else "Sir"
	cust = (doc.get("customer_name") or doc.get("party_name") or "").strip().lower()
	if not raw or raw.lower() == cust:
		return "", "Sir"
	return f"{raw} {word}", word


def _desc(d) -> str:
	"""The item text on the quote, without internal notes (SK 22-Nov) and without '(0 km)'."""
	from sk_app.print_rules import clean_description

	raw = (d.description or d.item_name or "").replace(" (0 km)", "")
	text = clean_description(frappe.utils.strip_html(raw.replace("<br>", "\n").replace("</p>", "\n")))
	return _esc(text or d.item_name).replace("\n", "<br>")


def _numbered(terms: str) -> str:
	"""Commercial terms as a numbered list (lines from the quote's terms; an existing list is kept)."""
	import re

	if re.search(r"<(ol|ul|li)\b", terms or "", re.I):
		return terms
	parts = [re.sub(r"^\s*\d+[.)]\s*", "", frappe.utils.strip_html(x)).strip() for x in re.split(r"<br\s*/?>|</p>|\n", terms or "")]
	parts = [x for x in parts if x]
	return "<ol>" + "".join(f"<li>{_esc(x)}</li>" for x in parts) + "</ol>" if parts else ""


def quote_html(doc) -> str:
	"""Jinja print format body: {{ sk_cabin_quote_html(doc) }}."""
	req = json.loads(doc.get("sk_cabin_request") or "null") or {}
	if req.get("kind") == "building":
		from sk_app import building_quote

		return building_quote.quote_html(doc, req)
	cabin = bool(req)
	ref = doc.get("sk_quote_ref") or doc.name
	rev = f"R{cint(doc.get('sk_rev'))}"
	date = formatdate(doc.transaction_date, "dd-MMM-yyyy")
	contact = doc.get("contact_display") or ""
	cust = doc.customer_name or doc.party_name
	from sk_app.tax_invoice import quote_to_lines

	attn, dear = salutation(doc)
	to = f"{_esc(cust)}" + quote_to_lines(doc) + (f"<br>Kind attn: {_esc(attn)}" if attn else "")
	rows = "".join(
		f"<tr><td class=c>{i}</td><td>{_desc(d)}</td><td class='c n'>{flt(d.qty):g}</td><td class=c>{_esc(d.uom)}</td>"
		f"<td class='r n'>{inr(d.rate)}</td><td class='r b n'>{inr(d.amount)}</td></tr>" for i, d in enumerate(doc.items, 1))
	disc = f"<tr><td colspan=5 class=r>Discount{f' {flt(doc.additional_discount_percentage):g}%' if doc.additional_discount_percentage else ''}</td><td class=r>- {inr(doc.discount_amount)}</td></tr>" if flt(doc.discount_amount) else ""
	li = lambda xs: "<ol>" + "".join(f"<li>{x}</li>" for x in xs) + "</ol>"  # noqa: E731
	if cabin:
		t = frappe._dict(req)
		subject = f"Quotation for supply of {cint(t.qty) or 1} no. {doc.items[0].description.split(' (L x W x H)')[0] if doc.items else 'cabin'}"
		intro = "Thank you for your enquiry. As requested, please find our offer for the portable cabin as per our standard specification."
		if req.get("type") == DESIGN:
			intro = "Thank you for your enquiry. As requested, please find our offer for the cabin as per the specification below."
	else:
		subject = f"Quotation for {_esc(doc.items[0].item_name) if doc.items else ''}"
		intro = "Thank you for your enquiry. Please find our offer below."
	sections = [f"<div class=bar>1. Price schedule (INR)</div><table class=p>{COLS}<tr><th>Sr.</th><th>Description</th><th>Qty</th><th>Unit</th><th>Unit price</th><th>Amount</th></tr>{rows}{disc}"
		f"<tr class=tot><td colspan=5 class=r>Total (excl. GST)</td><td class=r>{inr(doc.net_total)}</td></tr>"
		f"<tr class=gst><td colspan=5 class=r>GST @ 18%</td><td class=r>Extra</td></tr></table>"
		f"<div class=words>Amount in words (excl. GST): Rupees {words(int(round(flt(doc.net_total))))} Only</div>"]
	n = 2
	ms = is_noncabin(doc)
	shifting = ms and (_group(doc) in ("Machine Shifting", "Non-Cabin") or any("shift" in (d.description or d.item_name or "").lower() for d in doc.items))
	# a cabin outside the rate card prints the specification written for it, never the standard GI specification
	own = [_esc(x) for x in design_spec(req)] if req.get("type") == DESIGN else None
	blocks = ((("Technical details", own or SPEC), ("Customer scope", CUST_SCOPE), ("Exclusions and conditions", EXCL)) if cabin
		else (("Scope of work – SK Ind Tech", MS_SK_SCOPE), ("Customer scope", MS_CUST_SCOPE), ("Exclusions and conditions", MS_EXCL)) if shifting else ())
	for title, xs in blocks:  # SK 21-Nov checker: the section is "Customer scope", never the customer's own name
		sections.append(f"<div class=bar>{n}. {title}</div>{li(xs)}")
		n += 1
	# SK 21-Nov (as on the SK formats): the internal rate-card line is not for the customer
	terms = "<br>".join(x for x in (doc.terms or "").split("<br>") if "rate card" not in x.lower())
	terms = _numbered(terms)
	if terms.strip():
		sections.append(f"<div class=bar>{n}. Commercial terms</div><div>{terms}</div>")
	# SK 21-Nov checker: the salesperson's name under the signature, never "Administrator"
	owner = "" if doc.owner in ("Administrator", "Guest") else (frappe.db.get_value("User", doc.owner, "full_name") or "")
	# SK 21-Nov: the header follows the customer group, not the quote screen: groups under "Non-Cabin" get the
	# machine-shifting header and phone, every other customer gets the cabin banner and the cabin phones
	# -v2 pictures: the old contact line (gmail) replaced by the company phones and @skind.tech e-mail (checker 21-Nov)
	header = frappe.utils.get_url("/assets/sk_app/images/" + ("sk-quote-header-v2.png" if ms else "sk-cabin-quote-header-v2.png"))
	phones = "+91 97672 13521" if ms else CABIN_PHONES
	email = "sales@skind.tech" if ms else "cabin@skind.tech"  # SK 21-Nov: company e-mail on the quote, as on the SK formats
	# banner on every page and "Page x of y" footer (wkhtmltopdf header / footer, checker 21-Nov)
	band = f"QUOTATION &nbsp; | &nbsp; Ref: {_esc(ref)} &nbsp; | &nbsp; Date: {date} &nbsp; | &nbsp; Rev: {rev}"
	head = f"""<div id="header-html" class="hidden-pdf"><div style="padding:0 7mm"><img src="{header}" style="width:100%;display:block">
<div style="background:#C82030;color:#fff;font-weight:bold;text-align:center;padding:4px;font-size:10.5pt;font-family:'Liberation Sans',Arial,sans-serif">{band}</div><div style="height:7mm"></div></div></div>"""
	days = (getdate(doc.valid_till) - getdate(doc.transaction_date)).days if doc.valid_till and doc.transaction_date else None
	enquiry = "Your enquiry" + (f"; our drawing {_esc(doc.get('sk_drawing_ref'))}" if doc.get("sk_drawing_ref") else "")
	foot = f"""<div id="footer-html" class="hidden-pdf"><div style="padding:0 7mm"><table style="width:100%;font-family:'Liberation Sans',Arial,sans-serif;font-size:8pt;color:#555;border-top:1px solid #BFBFBF">
<tr><td>SK Ind Tech Solutions Pvt Ltd</td><td style="text-align:right">Page <span class="page"></span> of <span class="topage"></span></td></tr></table></div></div>"""
	return f"""<style>{CSS}</style>{head}<div class=skq>
<table class=addr style="width:100%;margin:6px 0 8px"><tr><td><b>To,</b><br>{to}</td><td style="width:48%"><span class=k>Quotation No.</span><b>{_esc(ref)}</b><br>
<span class=k>Date</span><b>{date}</b><br><span class=k>Revision</span><b>{rev}</b><br><span class=k>Validity</span><b>{f"{days} days" if days else (formatdate(doc.valid_till, "dd-MMM-yyyy") if doc.valid_till else "")}</b><br>
<span class=k>Enquiry</span><b>{enquiry}</b></td></tr></table>
<div class=subj>Subject: {_esc(subject)}</div><p>Dear {dear},<br>{intro}</p>
{"".join(sections)}
<p>We hope our offer is in line with your requirement and look forward to your valued order.</p>
<p><b>For SK Ind Tech Solutions Pvt Ltd</b><br><br><br><b>Authorised Signatory</b><br>{(_esc(owner) + "<br>") if owner else ""}
Phone: {phones} | E-mail: {email} | GSTIN 27ABBCS4285J1ZZ</p></div>{foot}"""


def sk_cabin_quote_html(doc) -> str:
	"""Jinja method for the print format (hooks: jinja methods)."""
	return quote_html(doc)
