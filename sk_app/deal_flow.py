"""Deal flow (SK 3-Dec "Ok"): drawing sent -> drawing approved -> one-press quote -> order, the same in SK App and Frappe CRM.

1. Design sends the drawing (Design status "Drawing Sent"): the deal moves to the Drawing stage by itself.
2. The deal owner records "Drawing approved" (Design status "Drawing Approved" + a comment on the deal).
3. The quote can be made only when the drawing is approved (cabin deals; "Not Required" and Non-Cabin skip it) and the
   customer details are complete. Deals already at Quotation or later are not held back.
4. One press of Make quote saves AND submits the Quotation; the deal is at Quotation; the PDF opens.
5. Order received makes the Sales Order and the deal goes Won (unchanged). Every refusal names what is missing.
The rules run on the ERPNext records (hooks), so SK App, the CRM screen and ERPNext behave the same.
"""

from __future__ import annotations

import frappe
from frappe import _
from frappe.utils import cint, flt

SENT = "Drawing Sent"
APPROVED = "Drawing Approved"
NOT_REQUIRED = "Not Required"
LATE_STEPS = ("Quotation", "Negotiations", "Won")
FORM_SCRIPT = "SK Deal Flow"


def _status_field() -> str | None:
	return "custom_design_status" if frappe.get_meta("CRM Deal").has_field("custom_design_status") else None


def _step(status: str | None) -> str | None:
	from sk_app.gates import _step

	return _step("CRM Deal", status)


def _is_cabin(deal: dict) -> bool:
	from sk_app.segments import CABIN, main_of, sub_of

	return main_of(sub_of(deal.get("sk_segment"))) == CABIN


def drawing_needed(deal: dict) -> bool:
	"""(a) Non-Cabin and 'Not Required' skip the drawing; (b) a deal already at Quotation or later is not held back."""
	from sk_app.quote_step_rules import DRAWING_OK

	if not _is_cabin(deal) or _step(deal.get("status")) in LATE_STEPS:
		return False
	return (deal.get("custom_design_status") or "") not in DRAWING_OK + (NOT_REQUIRED,)


def quote_gate(deal_name: str) -> dict:
	"""What still stops the quote on this deal (empty = Make quote may be pressed), and whether 'Drawing approved' fits."""
	fields = ["name", "status", "sk_segment", "deal_owner"] + ([_status_field()] if _status_field() else [])
	d = frappe.db.get_value("CRM Deal", deal_name, fields, as_dict=True) or {}
	missing = []
	if drawing_needed(d):
		missing.append(_("Drawing approved by the customer (tap Drawing approved once the customer OKs the drawing)")
			if d.get("custom_design_status") == SENT else _("Customer drawing from design (Design status now: {0})").format(d.get("custom_design_status") or "-"))
	from sk_app import gates
	from sk_app.erp_flow import customer_of

	missing += [w for _k, w in gates.quote_customer_missing(customer_of(deal_name), deal_name)]  # SK 3-Dec: name + mobile only
	return {"missing": missing, "can_approve_drawing": d.get("custom_design_status") in (SENT, "Revision Requested")}


def approve_drawing(user: str, deal: str) -> dict:
	"""(2) The owner records that the customer approved the drawing."""
	from sk_app import crm

	crm._check("CRM Deal", deal, "write")
	doc = frappe.get_doc("CRM Deal", deal)
	if not _status_field():
		frappe.throw(_("Design status field missing on the deal"))
	from sk_app.quote_step_rules import DRAWING_OK

	if (doc.custom_design_status or "") in DRAWING_OK:
		return {"name": deal, "design_status": doc.custom_design_status, "already": True}
	if doc.custom_design_status not in (SENT, "Revision Requested"):
		frappe.throw(_("No drawing has been sent yet: design sends the drawing first (Design status now: {0})").format(doc.custom_design_status or "-"))
	doc.custom_design_status = APPROVED
	doc.flags.ignore_permissions = True
	doc.save()
	name = frappe.db.get_value("User", user, "full_name") or user
	rev = doc.get("custom_drawing_rev")
	doc.add_comment("Comment", _("Drawing approved by the customer, recorded by {0}{1}.").format(name, f" ({rev})" if rev else ""))
	return {"name": deal, "design_status": APPROVED}


# SK 8-Dec (approved): only Design says the drawing is sent; a new cabin deal that asks for a drawing goes to Design at once
DRAWING_WORDS = ("drawing", "drwaing", "design", "layout", "plan", "3d", "ड्रॉइंग", "ड्रॉईंग", "नकाशा", "डिझाईन", "डिझाइन")
SENT_TO_DESIGN = "Sent to Design"
DESIGN_ONLY_MSG = ("Only Design can set 'Drawing Sent'. Please ask Design to send the drawing. / "
	"'Drawing Sent' फक्त डिझाईन विभाग करू शकतो. कृपया डिझाईनला ड्रॉइंग पाठवायला सांगा.")


def may_send_drawing(user: str | None = None) -> bool:
	"""Design people, the Claude / design accounts, admins and system jobs."""
	user = user or frappe.session.user
	if not user or user == "Administrator" or user.startswith("claude") or "System Manager" in frappe.get_roles(user):
		return True
	from sk_app.logins import profile_functions

	return "Design" in profile_functions(user)


def asks_drawing(text: str | None) -> bool:
	from sk_app.quote_pickup import needs_design

	low = (text or "").lower()
	return any(w in low for w in DRAWING_WORDS) or needs_design(text)


def check_drawing_sender(doc, method=None):
	"""CRM Deal validate, first of all: 'Drawing Sent' only by Design (SK 8-Dec), in SK App, Frappe CRM or ERPNext."""
	field = _status_field()
	if field and not doc.is_new() and doc.has_value_changed(field) and doc.get(field) == SENT and not may_send_drawing():
		frappe.throw(DESIGN_ONLY_MSG, frappe.PermissionError, title=_("Design only"))


def on_deal_validate(doc, method=None):
	"""(0) a new cabin deal that asks for a drawing starts at Design status 'Sent to Design'; only Design sets 'Drawing Sent'.
	(1) Drawing sent -> the deal is at the Drawing stage (never moved back from a later stage)."""
	field = _status_field()
	if not field:
		return
	if doc.is_new():
		if _is_cabin(doc.as_dict()) and (doc.get(field) or NOT_REQUIRED) == NOT_REQUIRED and not frappe.flags.sk_quote_in_hand \
				and asks_drawing(" ".join(str(doc.get(f) or "") for f in ("sk_product", "custom_design_notes", "description"))):
			doc.set(field, SENT_TO_DESIGN)
		return
	if not doc.has_value_changed(field) or doc.get(field) != SENT:
		return
	if _step(doc.status) in ("New", "Qualified", None) and frappe.db.exists("CRM Deal Status", doc.status or ""):
		target = next((s for s in frappe.get_all("CRM Deal Status", order_by="position asc", pluck="name") if _step(s) == "Drawing"), None)
		if target:
			doc.status = target


def submit_after_make(user: str, result: dict) -> dict:
	"""(4) One press: the quote just made is submitted at once (unless a discount waits for SK)."""
	if not result or not result.get("name") or result.get("discount_waiting"):
		return {**(result or {}), "submitted": False}
	from sk_app.writers.quotation import submit_quotation

	got = submit_quotation(user, result["name"], quiet=True)
	return {**result, "submitted": bool(got.get("submitted")), "submit_missing": got.get("missing") or []}


def quote_from_deal(user: str, deal: str) -> dict:
	"""CRM 'Make quote': the SK quote from the design price on the deal (the cabin type / options screen is in SK App)."""
	from sk_app import cabin_quote

	gate = quote_gate(deal)
	if gate["missing"]:
		frappe.throw(_("The quote cannot be made yet. Missing:") + "\n• " + "\n• ".join(gate["missing"]), title=_("Cannot go further"))
	d = frappe.get_doc("CRM Deal", deal)
	value = flt(d.get("custom_design_quote_value"))
	if value <= 0:
		frappe.throw(_("No design price on this deal yet. Make the quote in SK App (pick the cabin type and size), or ask design for the price."))
	title = (d.get("sk_product") or d.get("custom_cabin_use") or "Cabin").strip()
	spec = [f"{lbl}: {d.get(f)}" for f, lbl in (("custom_construction", "Construction"), ("custom_doors", "Doors"), ("custom_windows", "Windows"),
		("custom_special_requirements", "Requirement"), ("custom_drawing_rev", "As per drawing")) if d.meta.has_field(f) and d.get(f)]
	if cint(d.get("custom_toilet_required")):
		spec.append("Toilet: included")
	if cint(d.get("custom_ac_required")):
		spec.append("AC: provision included")
	L, W = _size(d)
	if not (L and W):
		frappe.throw(_("Size missing on the deal (length x width). Write it in the requirement, e.g. 20 x 10, or make the quote in SK App."))
	req = {"type": cabin_quote.DESIGN, "title": title, "length": L, "width": W,
		"height": flt(d.get("custom_height_ft")), "qty": cint(d.get("custom_cabin_qty")) or 1, "spec": "\n".join(spec) or title}
	out = cabin_quote.make(user, req, deal=deal)
	return submit_after_make(user, out)


def _size(d) -> tuple[float, float]:
	"""Length x width from the deal's design fields, else the size written in the requirement ("20x10 office cabin")."""
	L, W = flt(d.get("custom_length_ft")), flt(d.get("custom_width_ft"))
	if not (L and W):
		import re

		m = re.search(r"(\d+(?:\.\d+)?)\s*(?:ft|feet|')?\s*[x×*]\s*(\d+(?:\.\d+)?)", " ".join(str(d.get(f) or "") for f in ("sk_product", "custom_special_requirements")), re.I)
		if m:
			L, W = flt(m.group(1)), flt(m.group(2))
	return L, W


TYPE_WORDS = (("toilet", "toilet"), ("frp", "frp_security"), ("security", "security"), ("storage", "storage"), ("store", "storage"),
	("office", "office"), ("site office", "office"))


def quote_prefill(deal: str) -> dict:
	"""SK 3-Dec "approve" (A, minimum input): the quote screen opens filled from the deal and design's drawing data: cabin
	type, size, height, quantity and the extras the deal asks for. The person only checks it and presses Make quote."""
	d = frappe.get_doc("CRM Deal", deal)
	text = " ".join(str(d.get(f) or "") for f in ("sk_product", "custom_cabin_use", "sk_segment", "custom_special_requirements")
		if d.meta.has_field(f)).lower()
	kind = next((k for w, k in TYPE_WORDS if w in text), None)
	L, W = _size(d)
	opts = {}
	if cint(d.get("custom_toilet_required")) and kind != "toilet":
		opts["toilet_unit"] = 1
	if cint(d.get("custom_ac_required")):
		opts["ac_point"] = 1
	return {"type": kind, "length": L or None, "width": W or None, "height": flt(d.get("custom_height_ft")) or None,
		"qty": cint(d.get("custom_cabin_qty")) or 1, "options": opts}


CRM_SCRIPT = """class CRMDeal {
	// SK 3-Dec deal flow: same buttons and rules as SK App (sk_app.deal_flow)
	onLoad() {
		if (this.doc.__newDocument) return
		this.doc.trigger('skFlow')
	}
	skFlow() {
		call("sk_app.api.deal_quote_gate", { deal: this.doc.name }).then((g) => {
			if (g.can_approve_drawing) {
				this.actions.push({ label: "Drawing approved", onClick: () => {
					call("sk_app.api.deal_drawing_approved", { deal: this.doc.name }).then(() => { toast.success("Drawing approved recorded"); this.doc.reload && this.doc.reload() })
						.catch((e) => toast.error((e.messages && e.messages[0]) || "Not saved"))
				} })
			}
			this.actions.push({ label: "Make quote (SK)", onClick: () => {
				if (g.missing.length) { toast.error("Missing: " + g.missing.join("; ")); return }
				call("sk_app.api.deal_make_quote", { deal: this.doc.name }).then((r) => {
					toast.success(r.submitted ? "Quotation " + r.name + " made and submitted" : "Quotation " + r.name + " saved (waiting for SK approval)")
					if (r.pdf) window.open(r.pdf, "_blank")
				}).catch((e) => toast.error((e.messages && e.messages[0]) || "Quote not made"))
			} })
		})
	}
}"""


def ensure_crm_script():
	"""The CRM deal page gets the same two actions (on migrate)."""
	if not frappe.db.exists("DocType", "CRM Form Script"):
		return
	# SK 3-Dec "approve all": ERPNext's own "Create Quotation" (a blank ERPNext quotation, outside this flow) is hidden
	if frappe.db.exists("CRM Form Script", "Create Quotation from CRM Deal"):
		frappe.db.set_value("CRM Form Script", "Create Quotation from CRM Deal", "enabled", 0)
	vals = {"dt": "CRM Deal", "view": "Form", "enabled": 1, "script": CRM_SCRIPT}
	if frappe.db.exists("CRM Form Script", FORM_SCRIPT):
		frappe.db.set_value("CRM Form Script", FORM_SCRIPT, vals)
	else:
		frappe.get_doc({"doctype": "CRM Form Script", "name": FORM_SCRIPT, "__newname": FORM_SCRIPT, **vals}).insert(ignore_permissions=True)
