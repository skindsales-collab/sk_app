"""SK 23-Dec (auto quote from mail, item 1): RFQ mails filed as Complaint are sorted again.

Continual's three RFQ mails (cabin@) were in the complaint box. The newest one becomes a lead for the customer's own
salesperson (or goes onto the lead / deal already made for it); the two older ones go onto the deals Swati made by
hand. Any other recent RFQ mail wrongly in the complaint box goes back to the team's New mails.
"""

import frappe

HAND_DEALS = {"99blgn2aet": "CRM-DEAL-2026-00224", "7k321r60ae": "CRM-DEAL-2026-00024",
	"cu6bul2hp7": "CRM-DEAL-2026-00232"}  # 00232 made on live 23-Dec 20:49 for the newest RFQ (no second lead)
NEW_RFQ = ("cu6bul2hp7",)


def execute():
	from sk_app import mailbox

	if not frappe.get_meta("Communication").has_field("sk_mail_status"):
		return
	for comm, deal in HAND_DEALS.items():
		if frappe.db.exists("Communication", comm) and frappe.db.exists("CRM Deal", deal):
			owner = frappe.db.get_value("CRM Deal", deal, "deal_owner")
			mailbox._set(comm, reference_doctype="CRM Deal", reference_name=deal, sk_mail_status="Taken", sk_taken_by=owner)
	# only when its deal is not on this site (the Mac copy): the newest RFQ becomes a lead; on live it is linked above
	mailbox.resort_rfq(tuple(c for c in NEW_RFQ if not frappe.db.get_value("Communication", c, "reference_name")))
