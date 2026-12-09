"""View-only login (SK 8-Dec-2026: Mr Rakesh Bhan, Director Sales & Marketing, reviews all sales and marketing data).

A person with the role "SK Sales Reviewer" (or the SK App function "Sales Review") only looks:
- one central lock on every request (hooks before_request): every save / send / upload / export call is refused with
  one clear English + Marathi message; reading screens keep working;
- a second lock on every record (hooks doc_events "*"): even a save that skips ERPNext permissions
  (ignore_permissions in app code) is refused for this login;
- ERPNext / CRM desk: the role has read + report + print only (patch add_sales_reviewer_role), no export.
Admins (Administrator, System Manager) are never view-only.
"""

import frappe
from frappe import _

ROLE = "SK Sales Reviewer"
FUNCTION = "Sales Review"
MSG_EN = "View only login. You cannot change data."
MSG_MR = "फक्त पाहण्यासाठी लॉगिन. तुम्ही माहिती बदलू शकत नाही."
MESSAGE = f"{MSG_EN} / {MSG_MR}"

# the read-only rights of the role (desk + CRM): read, report, print. Never write / create / delete / submit / export / import / share / email
READ_DOCTYPES = ["Lead", "Opportunity", "Quotation", "Sales Order", "Customer", "Contact", "Address", "Item",
	"CRM Lead", "CRM Deal", "CRM Organization", "CRM Task", "FCRM Note", "CRM Call Log", "CRM Lead Status", "CRM Deal Status"]
READ_RIGHTS = {"read": 1, "report": 1, "print": 1}
NO_RIGHTS = ("write", "create", "delete", "submit", "cancel", "amend", "export", "import", "share", "email", "set_user_permissions")

# SK App calls a view-only person may still make: own PIN / face lock, language, screen timings and errors, training,
# and the Problem / Suggestion desk (SK 8-Dec: "desk issue is OK to keep")
SELF_METHODS = {"perf_log", "report_screen_error", "set_language", "set_pin", "lock_now", "unlock_pin", "face_options", "face_setup",
	"face_unlock", "reset_face", "training_done", "training_ask", "desk_send", "desk_feedback", "desk_follow_up", "desk_ready_not_solved", "add_work"}
# SK App screens that look like reading screens (open to GET) but save something
WRITE_GET_METHODS = {"save_el_points", "add_kpi_action", "finish_kpi_action", "view_as", "work_as", "site_checks", "replay_check"}
# other apps' calls that only keep the screen working (list settings, notifications read, session)
OTHER_OK = ("frappe.model.utils.user_settings.save", "frappe.desk.doctype.notification_log.", "frappe.realtime.", "frappe.sessions.",
	"frappe.auth.", "logout", "login", "frappe.www.login.", "frappe.core.doctype.user.user.reset_password", "frappe.desk.form.load.",
	"frappe.desk.search.", "frappe.desk.reportview.get", "frappe.desk.listview.", "frappe.client.get", "frappe.desk.desktop.",
	"frappe.utils.print_format.download_pdf", "frappe.www.printview.")  # SK 8-Dec: print / PDF view allowed
# other apps' calls that change data or take data out (also refused by the role's rights; this says why at once)
OTHER_BLOCK = ("frappe.client.insert", "frappe.client.save", "frappe.client.set_value", "frappe.client.delete", "frappe.client.submit",
	"frappe.client.cancel", "frappe.client.rename_doc", "frappe.client.bulk_update", "frappe.desk.form.save.", "frappe.desk.form.utils.",
	"frappe.desk.form.assign_to.", "frappe.desk.form.linked_with.cancel", "frappe.handler.upload_file", "upload_file", "frappe.handler.run_doc_method",
	"run_doc_method", "runserverobj", "frappe.desk.reportview.export_query", "frappe.desk.reportview.delete_items", "frappe.desk.query_report.export_query",
	"frappe.core.doctype.data_export.", "frappe.core.doctype.data_import.", "frappe.model.workflow.", "frappe.share.", "frappe.desk.like.",
	"frappe.desk.doctype.tag.", "frappe.email.", "frappe.core.doctype.communication.email.", "frappe.utils.print_format.download_multi_pdf",
	"frappe.desk.reportview.bulk", "frappe.model.rename_doc.", "frappe.desk.page.setup_wizard.")
WRITE_WORDS = ("insert", "save", "set_", "update", "delete", "remove", "create", "add_", "new_", "submit", "cancel", "apply", "assign",
	"upload", "import", "export", "rename", "bulk", "make_", "convert", "attach", "send", "toggle", "mark_", "approve", "reject", "post_",
	"duplicate", "merge", "download")
# records that are written for any login just by using the app or the desk (logs, sessions, own lock)
HOUSEKEEPING = {"Activity Log", "Access Log", "Route History", "Version", "Error Log", "SK App Lock Log", "SK Perf Log", "SK Rule Log",
	"Session Default", "Session Defaults", "Notification Log", "View Log", "Scheduled Job Log", "SK App Unlock Key", "Prepared Report",
	"Document Follow", "Energy Point Log", "User Settings"}
PATHS_OK = ("/api/method/login", "/api/method/logout")


def is_view_only(user: str | None = None) -> bool:
	"""The view-only reviewer: role SK Sales Reviewer or SK App function Sales Review; never an admin."""
	user = user or frappe.session.user
	if not user or user in ("Administrator", "Guest"):
		return False
	cache = getattr(frappe.local, "sk_view_only", None) if getattr(frappe.local, "request", None) else {}
	if cache is None:  # once per web request (the check runs on every record saved)
		cache = frappe.local.sk_view_only = {}
	if user not in cache:
		roles = set(frappe.get_roles(user))
		hit = ROLE in roles
		if not hit and frappe.db.exists("SK App User", {"user": user, "enabled": 1}):
			from sk_app.logins import profile_functions

			hit = FUNCTION in profile_functions(user)
		cache[user] = bool(hit) and "System Manager" not in roles
	return cache[user]


def refuse():
	frappe.throw(MESSAGE, frappe.PermissionError, title=_("View only"))


def method_allowed(cmd: str) -> bool:
	"""Is this /api/method call allowed for a view-only login?"""
	cmd = (cmd or "").strip().strip("/")
	if not cmd:
		return True
	if cmd.startswith("sk_app."):
		short = cmd.rsplit(".", 1)[-1]
		if not cmd.startswith("sk_app.api."):
			return False  # tally / library / hub / setup ... endpoints are not for the reviewer
		if short in SELF_METHODS:
			return True
		if short in WRITE_GET_METHODS:
			return False
		from sk_app import api

		fn = getattr(api, short, None)
		if not fn or fn not in frappe.whitelisted:
			return False
		methods = frappe.allowed_http_methods_for_whitelisted_func.get(fn) or ["GET", "POST", "PUT", "DELETE"]
		return "GET" in methods  # reading screens are open to GET; every save is POST only
	if any(cmd == b or cmd.startswith(b) for b in OTHER_BLOCK):
		return False
	if any(cmd == o or cmd.startswith(o) for o in OTHER_OK):
		return True
	last = cmd.rsplit(".", 1)[-1].lower()
	return not any(last.startswith(w) or f"_{w}" in last for w in WRITE_WORDS)


def is_self_call(cmd: str) -> bool:
	return (cmd or "").startswith("sk_app.api.") and cmd.rsplit(".", 1)[-1] in SELF_METHODS


def before_request():
	"""hooks before_request: the one lock in front of every save for a view-only login."""
	request = getattr(frappe.local, "request", None)
	if not request or not is_view_only():
		return
	path = request.path or ""
	if path in PATHS_OK:
		return
	method = (request.method or "GET").upper()
	cmd = None
	for prefix in ("/api/method/", "/api/v1/method/", "/api/v2/method/"):
		if path.startswith(prefix):
			cmd = path[len(prefix):]
			break
	if cmd is None and frappe.form_dict.get("cmd"):
		cmd = frappe.form_dict.get("cmd")
	if cmd is not None:
		if not method_allowed(cmd):
			refuse()
		if is_self_call(cmd):
			frappe.flags.sk_view_only_self = True
		return
	if (path.startswith("/api/resource/") or path.startswith("/api/v1/resource/") or path.startswith("/api/v2/document/")) and method != "GET":
		refuse()


def doc_guard(doc, method=None, *args, **kwargs):  # before_rename also passes old, new, merge
	"""hooks doc_events "*": no record is written in a view-only login's name, whatever the route."""
	if frappe.flags.get("in_migrate") or frappe.flags.get("in_install") or frappe.flags.get("in_patch"):
		return
	if doc.doctype in HOUSEKEEPING or frappe.flags.get("sk_view_only_self"):
		return
	if is_view_only():
		refuse()


# ---------- the role (patch add_sales_reviewer_role, and after every migrate) ----------

def ensure_role():
	"""Role SK Sales Reviewer with read + report + print on the sales doctypes, nothing else. Safe to run again: a role or
	rule SK already made by hand on live is kept and only put back to read-only."""
	from frappe.permissions import add_permission

	if not frappe.db.exists("Role", ROLE):
		frappe.get_doc({"doctype": "Role", "role_name": ROLE, "desk_access": 1}).insert(ignore_permissions=True)
	for doctype in READ_DOCTYPES:
		if not frappe.db.exists("DocType", doctype):
			continue
		if not frappe.db.exists("Custom DocPerm", {"parent": doctype, "role": ROLE, "permlevel": 0}):
			add_permission(doctype, ROLE, 0)
		for name in frappe.get_all("Custom DocPerm", filters={"parent": doctype, "role": ROLE}, pluck="name"):
			values = {**READ_RIGHTS, **{f: 0 for f in NO_RIGHTS if frappe.db.has_column("Custom DocPerm", f)}}
			frappe.db.set_value("Custom DocPerm", name, values, update_modified=False)
		frappe.clear_cache(doctype=doctype)
