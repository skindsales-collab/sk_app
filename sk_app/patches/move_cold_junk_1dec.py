"""SK 1-Dec ("Yes, move all 480"): cold-calling / marketing leads set to Junk go to the Marketing list once.
Scope: status Junk Lead / Junk / Unqualified, AND (sk_cold = 1 OR a marketing source), AND no deal, quotation or sales order.
Each lead's calls and notes move to its Marketing-list Contact (found by mobile, else made) and the lead is removed."""

import frappe

SOURCES = ["Marketing call", "Marketingg call", "Cold Calling", "TLC Expo", "Physical Marketing", "What's App Marketing",
	"Mail Marketing", "Mass Mailing", "Campaign"]
STATUSES = ["Junk Lead", "Junk", "Unqualified"]


def scope() -> list[str]:
	if not frappe.db.exists("DocType", "CRM Lead"):
		return []
	meta = frappe.get_meta("CRM Lead")
	names = set(frappe.get_all("CRM Lead", filters={"status": ["in", STATUSES], "source": ["in", SOURCES]}, pluck="name", limit=0))
	if meta.has_field("sk_cold"):
		names |= set(frappe.get_all("CRM Lead", filters={"status": ["in", STATUSES], "sk_cold": 1}, pluck="name", limit=0))
	out = []
	for n in sorted(names):
		if frappe.db.get_value("CRM Lead", n, "converted") or frappe.db.exists("CRM Deal", {"lead": n}):
			continue
		if frappe.db.exists("Quotation", {"party_name": n}) or frappe.db.exists("Sales Order", {"po_no": ["like", f"%{n}%"]}):
			continue
		out.append(n)
	return out


def execute():
	from sk_app.cold_calls import move_to_marketing

	names = scope()
	moved, kept = 0, []
	for n in names:
		try:
			if move_to_marketing(n):
				moved += 1
			else:
				kept.append(n)  # no mobile and no e-mail: nothing to put on the Marketing list
		except Exception:
			frappe.log_error(f"SK App cold junk lead {n} not moved")
			kept.append(n)
	frappe.log_error(title="SK App cold junk leads moved (1-Dec)", message=f"in scope {len(names)}, moved {moved}, kept {len(kept)}: {kept[:50]}")
