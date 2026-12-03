"""SK 1-Dec Fix 18: one name per lead source and status (India Mart / Indiamart -> IndiaMART, Marketingg call -> Marketing call,
Junk -> Junk Lead). Every lead / deal keeps its value under the kept name (Frappe's merge rename updates every link)."""

import frappe

from sk_app.cold_rules import SOURCE_MERGE, STATUS_MERGE


def _merge(doctype: str, old: str, new: str):
	if not frappe.db.exists(doctype, old) or old == new:
		return
	if frappe.db.exists(doctype, new):
		frappe.rename_doc(doctype, old, new, merge=True, force=True)
	else:
		frappe.rename_doc(doctype, old, new, force=True)


def execute():
	if frappe.db.exists("DocType", "CRM Lead Source"):
		for old, new in SOURCE_MERGE.items():
			try:
				_merge("CRM Lead Source", old, new)
			except Exception:
				frappe.log_error(f"SK merge lead source {old}")
	if frappe.db.exists("DocType", "CRM Lead Status"):
		for old, new in STATUS_MERGE.items():
			try:
				if frappe.db.exists("CRM Lead Status", old) and frappe.db.exists("CRM Lead Status", new):
					frappe.db.sql("update `tabCRM Lead` set status = %s where status = %s", (new, old))
					frappe.delete_doc("CRM Lead Status", old, force=True, ignore_permissions=True)
			except Exception:
				frappe.log_error(f"SK merge lead status {old}")
