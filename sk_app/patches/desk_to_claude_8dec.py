"""SK 8-Dec (ISS-2026-00045 went to Samir): open desk requests move to Claude, and their [Desk] ToDos that sit with an
area owner / AI & ERP (Samir) are closed, so nobody's My Day is filled with them. CEO ToDos (app change, not solved
twice) stay."""

import frappe


def execute():
	if not frappe.db.has_column("Issue", "sk_kind"):
		return
	from sk_app.issue_desk import CLAUDE_FUNCTION, TAG, _ceos, claude_user

	claude, ceos = claude_user(), set(_ceos())
	open_ones = frappe.get_all("Issue", filters={"sk_kind": ["is", "set"], "status": ["in", ["Open", "Replied", "On Hold"]]}, pluck="name")
	for name in open_ones:
		frappe.db.set_value("Issue", name, {"sk_concerned_function": CLAUDE_FUNCTION, "sk_concerned_user": claude}, update_modified=False)
	# only the old "sent to the area owner" ToDos ("[Desk] Problem (Area) from ..."); a "[Task user]" job Claude gave stays
	old = tuple(f"{TAG} {k} (" for k in ("Problem", "Question", "Suggestion"))
	for t in frappe.get_all("ToDo", filters={"reference_type": "Issue", "status": "Open", "description": ["like", f"{TAG}%"]},
			fields=["name", "allocated_to", "description"]):
		if t.allocated_to not in ceos and t.allocated_to != claude and (t.description or "").startswith(old):
			frappe.db.set_value("ToDo", t.name, "status", "Closed", update_modified=False)
