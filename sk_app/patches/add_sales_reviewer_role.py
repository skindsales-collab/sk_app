"""SK 8-Dec-2026: role SK Sales Reviewer for Mr Rakesh Bhan (Director Sales & Marketing): read, report and print on the
sales doctypes only. Runs safely again (a role made by hand on live first is kept and set back to read-only)."""


def execute():
	from sk_app.core.view_only import ensure_role

	ensure_role()
