"""SK 8-Dec-2026 (approved): the deal stage "Demo/Making" is called "Drawing" everywhere (SK App, Frappe CRM, lists,
mails), matching SK's flow New -> Qualified -> Drawing -> Quotation. The CRM Deal Status record is renamed, so every deal
in it and its status history follow; if a "Drawing" status is already there, the two are merged. SK App finds the
stage by the word "draw", so nothing else changes. Runs once; does nothing when "Demo/Making" is not there."""

import frappe

OLD, NEW = "Demo/Making", "Drawing"


def execute():
	if not frappe.db.exists("DocType", "CRM Deal Status") or not frappe.db.exists("CRM Deal Status", OLD):
		return
	merge = bool(frappe.db.exists("CRM Deal Status", NEW))
	frappe.rename_doc("CRM Deal Status", OLD, NEW, merge=merge, force=True, show_alert=False)
	if frappe.get_meta("CRM Deal Status").has_field("deal_status"):
		frappe.db.set_value("CRM Deal Status", NEW, "deal_status", NEW, update_modified=False)
	if frappe.db.exists("DocType", "CRM Status Change Log"):  # the deal's stage history reads the same way
		for col in ("from", "to"):
			if frappe.db.has_column("CRM Status Change Log", col):
				frappe.db.sql(f"update `tabCRM Status Change Log` set `{col}` = %s where `{col}` = %s", (NEW, OLD))
	frappe.db.commit()
