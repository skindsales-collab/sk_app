"""Machine shifting quote from what the customer sent (SK 3-Dec-2026 "approve", like the Ecozen quote SAL-QTN-2026-00075).

The salesperson gives only: the RFQ received (PDF / screenshot / photo; a mail to sales@ is already on the deal), the
vendor's quote if any, and our lump-sum price before GST. "Send for quote" puts the deal in the quote queue.
Claude (ERP project, hourly run through SK Hub, no outside API) reads the files in ERPNext and writes the draft
Quotation on the deal: numbered scope points from the RFQ, one lump-sum line on the shared service item, the standard
machine shifting terms. When that draft lands, the salesperson gets "Check and send": one press submits it and the
SK-format PDF goes to the customer.
"""

from __future__ import annotations

import frappe
from frappe import _
from frappe.utils import flt, strip_html

SERVICE_ITEM = "Machine Shifting Service"
SAC = "998719"
PRICE_FIELD = "sk_ms_price"
QUEUE = "Sent to Quote"
READY = "In Quote"
TASK_MARK = "[MS quote]"


def ensure_setup():
	"""The shared service item and the 'our price' field on the deal (on migrate)."""
	if frappe.db.exists("DocType", "CRM Deal"):
		from frappe.custom.doctype.custom_field.custom_field import create_custom_fields

		after = "ms_quote_status" if frappe.get_meta("CRM Deal").has_field("ms_quote_status") else None
		create_custom_fields({"CRM Deal": [{"fieldname": PRICE_FIELD, "label": "Our price for the quote (lump sum, before GST)",
			"fieldtype": "Currency", "insert_after": after}]}, update=True)
	if frappe.db.exists("Item", SERVICE_ITEM):
		return
	try:
		from sk_app.cabin_quote import hsn_fields

		hsn = {"gst_hsn_code": SAC} if frappe.db.exists("GST HSN Code", SAC) else hsn_fields()
		group = "Services" if frappe.db.exists("Item Group", "Services") else frappe.db.get_value("Item Group", {"is_group": 0})
		frappe.get_doc({"doctype": "Item", "item_code": SERVICE_ITEM, "item_name": SERVICE_ITEM, "item_group": group, "stock_uom": "Nos",
			"is_stock_item": 0, "is_sales_item": 1, "is_purchase_item": 0, "include_item_in_manufacturing": 0,
			"description": "Machine / equipment shifting, lump sum as per the scope in the quotation", **hsn}).insert(ignore_permissions=True)
	except Exception:
		frappe.log_error("SK App machine shifting service item")


def _is_cabin(deal: str) -> bool:
	from sk_app.segments import CABIN, main_of, sub_of

	return main_of(sub_of(frappe.db.get_value("CRM Deal", deal, "sk_segment"))) == CABIN


def _received(deal: str) -> int:
	"""Files on the deal + mails received on it (the RFQ)."""
	files = frappe.db.count("File", {"attached_to_doctype": "CRM Deal", "attached_to_name": deal, "is_folder": 0})
	mails = frappe.db.count("Communication", {"reference_doctype": "CRM Deal", "reference_name": deal, "sent_or_received": "Received"}) \
		+ frappe.db.count("Communication", {"reference_doctype": "CRM Lead", "reference_name": frappe.db.get_value("CRM Deal", deal, "lead") or "",
			"sent_or_received": "Received"})
	return files + mails


def send_for_quote(user: str, deal: str, price, files: list | None = None, note: str | None = None) -> dict:
	"""Step 1 (salesperson): RFQ / vendor quote attached + our price -> the deal waits for Claude's quote."""
	from sk_app import crm
	from sk_app.store import attach
	from sk_app.writers.customer import make_customer

	crm._check("CRM Deal", deal, "write")
	if _is_cabin(deal):
		frappe.throw(_("This is a cabin deal: make its quote with Make quote (cabin)"))
	price = flt(price)
	if price <= 0:
		frappe.throw(_("Please type our price (lump sum, before GST)"))
	for f in files or []:
		if f:
			attach(f, "CRM Deal", deal, user)
	if not _received(deal):
		frappe.throw(_("Attach what the customer sent (RFQ PDF, screenshot or photo), so the scope can be read from it"))
	make_customer(user, deal)  # the quote's customer exists now (name + mobile from the deal; GSTIN / address come with the order)
	vals = {PRICE_FIELD: price}
	meta = frappe.get_meta("CRM Deal")
	if meta.has_field("ms_quote_status"):
		vals["ms_quote_status"] = QUEUE
	if (note or "").strip() and meta.has_field("ms_notes"):
		old = frappe.db.get_value("CRM Deal", deal, "ms_notes") or ""
		vals["ms_notes"] = (old + "\n" if old else "") + note.strip()
	frappe.db.set_value("CRM Deal", deal, vals)
	name = frappe.db.get_value("User", user, "full_name") or user
	frappe.get_doc("CRM Deal", deal).add_comment("Comment", _("Sent for the machine shifting quote by {0}: our price ₹{1:,.0f} before GST.{2}").format(
		name, price, (" " + _("Note") + ": " + note.strip()) if (note or "").strip() else ""))
	return {"deal": deal, "status": QUEUE, "price": price}


def queue() -> list[dict]:
	"""For Claude's hourly run: deals sent for the quote with our price and no quotation yet."""
	if not frappe.get_meta("CRM Deal").has_field(PRICE_FIELD):
		return []
	out = []
	for d in frappe.get_all("CRM Deal", filters={PRICE_FIELD: [">", 0], "ms_quote_status": QUEUE}, fields=["name", "organization", "deal_owner", PRICE_FIELD]):
		if not frappe.db.exists("Quotation", {"crm_deal": d.name, "docstatus": ["<", 2]}):
			out.append(d)
	return out


def on_quote_insert(doc, method=None):
	"""Claude's draft quote landed on a deal sent for quote: the salesperson gets 'Check and send' (My Day + Home)."""
	deal = doc.get("crm_deal")
	if not deal or not frappe.get_meta("CRM Deal").has_field(PRICE_FIELD) or not flt(frappe.db.get_value("CRM Deal", deal, PRICE_FIELD)):
		return
	if frappe.db.get_value("CRM Deal", deal, "ms_quote_status") != QUEUE:
		return
	frappe.db.set_value("CRM Deal", deal, "ms_quote_status", READY, update_modified=False)
	owner = frappe.db.get_value("CRM Deal", deal, "deal_owner")
	if owner and owner != frappe.session.user:
		from sk_app.store import _todo

		org = frappe.db.get_value("CRM Deal", deal, "organization") or deal
		_todo(owner, "CRM Deal", deal, f"{TASK_MARK} Check and send: quote {doc.name} for {org} is ready. Open the deal, check the scope "
			f"and price, tap Submit, then Send to customer.")


def on_quote_submit(doc, method=None):
	"""The quote is sent: the 'Check and send' task closes."""
	deal = doc.get("crm_deal")
	if not deal:
		return
	for t in frappe.get_all("ToDo", filters={"reference_type": "CRM Deal", "reference_name": deal, "status": "Open",
			"description": ["like", f"{TASK_MARK}%"]}, pluck="name"):
		frappe.db.set_value("ToDo", t, "status", "Closed")
	if frappe.get_meta("CRM Deal").has_field("ms_quote_status") and frappe.db.get_value("CRM Deal", deal, "ms_quote_status") in (QUEUE, READY):
		frappe.db.set_value("CRM Deal", deal, "ms_quote_status", "Quote Sent", update_modified=False)


def margin_note(price: float, vendor: float) -> str:
	"""Plain words for the margin check Claude writes on the deal (also used by the tests)."""
	if vendor <= 0:
		return ""
	pct = round((price - vendor) * 100 / vendor, 1)
	return f"Our price is {pct}% over the vendor's quote" + (" — LOW margin, please check before sending." if pct < 15 else ".")
