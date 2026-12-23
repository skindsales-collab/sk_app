"""Team mailboxes in the app (change list point 14, SK 26-Oct-2026).

cabin@ for the sales team (Rushi, Swati, Pranali, Rahul), service@ for Aditya, acc@ for Accounts, sales@ for the CEO,
info@ for HR (SK App Settings > Team mailboxes). ERPNext's Email Accounts fetch the mails; the app shows each team
its box, with a status per mail so two people never answer the same one: New → Taken by … → Replied / Lead made.
"""
import json

import re

import frappe
from frappe import _
from frappe.utils import add_days, add_to_date, getdate, now_datetime, strip_html

from sk_app.logic import parse_lines

STATUSES = ("New", "Taken", "Replied", "Lead made", "Not a lead", "Complaint")
DEFAULT_MAP = ("cabin@skind.tech: Sales, Marketing\nservice@skind.tech: Machine Shifting, service@skind.tech\n"
	"acc@skind.tech: Accounts\nsales@skind.tech: Management\ninfo@skind.tech: HR\n"
	# SK 27-Oct: supplier mails (any box) go to Purchase; an app-only box until a real purchase@ mail ID is added
	"purchase@skind.tech: Purchase")
PURCHASE_BOX = "purchase@skind.tech"
# SK 1-Nov: prod@ was added by mistake, no such mail ID exists; never show it, even if it is in SK App Settings
REMOVED_BOXES = {"prod@skind.tech"}


def team_boxes() -> dict:
	"""{mailbox: [functions or logins]} from SK App Settings."""
	text = frappe.get_cached_doc("SK App Settings").get("mailbox_map") or ""
	out = {}
	# a box set in SK App Settings wins; a box only in the default list (added later) still shows
	for line in parse_lines(DEFAULT_MAP) + parse_lines(text):
		box, sep, who = line.partition(":")
		if sep and "@" in box and box.strip().lower() not in REMOVED_BOXES:
			out[box.strip().lower()] = [w.strip() for w in who.split(",") if w.strip()]
	return out


def boxes_for(user: str) -> list[str]:
	from sk_app.logins import profile_functions

	mine = set(profile_functions(user)) | {user}
	if user == "Administrator" or "Management" in mine:  # SK 27-Oct: the CEO checks every team mailbox
		return list(team_boxes())
	return [box for box, who in team_boxes().items() if mine & set(who)]


def _accounts(boxes: list[str]) -> list[str]:
	"""ERPNext Email Accounts of the boxes: a mail forwarded or Bcc'd to cabin@ has another address in its recipients."""
	return frappe.get_all("Email Account", filters={"email_id": ["in", boxes]}, pluck="name") if boxes else []


def people_of(box: str) -> list[dict]:
	from sk_app.logins import profile_functions

	who = set(team_boxes().get(box, []))
	rows = frappe.get_all("SK App User", filters={"enabled": 1}, fields=["user", "full_name"])
	return [r for r in rows if r.user in who or who & set(profile_functions(r.user))]


def _check(user: str, comm: str) -> frappe._dict:
	fields = ["name", "recipients", "sender", "subject", "sk_mail_status", "sk_taken_by", "reference_doctype", "reference_name",
		"sent_or_received", "email_account"] + (["sk_box"] if _has_box_field() else [])
	row = frappe.db.get_value("Communication", comm, fields, as_dict=True)
	if not row:
		frappe.throw(_("Mail not found"))
	mine = boxes_for(user)
	box = _box_of(row, mine, _account_boxes())
	if box not in mine:
		frappe.throw(_("This mail is not in your team mailbox"), frappe.PermissionError)
	row["box"] = box
	return row


def _has_box_field() -> bool:
	return frappe.get_meta("Communication").has_field("sk_box")


def _account_boxes() -> dict:
	return {a.name: a.email_id.lower() for a in frappe.get_all("Email Account", fields=["name", "email_id"]) if a.email_id}


def _box_of(row, boxes: list[str], box_of_account: dict) -> str | None:
	"""A mail moved to another team (sk_box) belongs there; else the team address it was sent to, else the account
	that fetched it (a mail Bcc'd or forwarded to cabin@ has another address in its recipients)."""
	if row.get("sk_box"):
		return row.sk_box
	return next((b for b in boxes if b in (row.recipients or "").lower()), None) or box_of_account.get(row.email_account)


def _received(boxes: list[str], since=None, fields=None, filters=None, limit=0, start=0, by="communication_date"):
	acc = _accounts(boxes)
	or_filters = [["recipients", "like", f"%{b}%"] for b in boxes] + ([["email_account", "in", acc]] if acc else [])
	if _has_box_field():
		or_filters.append(["sk_box", "in", boxes])
	f = {"communication_medium": "Email", "sent_or_received": "Received", **(filters or {})}
	if since:
		f[by] = [">=", since]  # SK 21-Nov: the 5-minute scans use creation (when ERPNext got it), so an old read mail fetched late still counts
	return frappe.get_all("Communication", filters=f, or_filters=or_filters, order_by="communication_date desc",
		fields=["name", "recipients", "email_account", "sk_mail_status", "reference_doctype", "communication_date"]
		+ (["sk_box"] if _has_box_field() else []) + (fields or []), limit=limit, start=start)


def _status(r) -> str:
	return r.sk_mail_status or ("Lead made" if r.reference_doctype in ("CRM Lead", "CRM Deal") else "New")


def counts(boxes: list[str]) -> dict:
	"""Per mailbox (SK 27-Oct): received today, leads made and replied today, waiting (New), waiting over 2 hours / 1 day."""
	out = {b: {"box": b, "today": 0, "leads_today": 0, "replied_today": 0, "waiting": 0, "late": 0, "day_late": 0} for b in boxes}
	if not boxes:
		return out
	today, now, box_of = getdate(), now_datetime(), _account_boxes()
	for r in _received(boxes, since=add_days(today, -30)):
		b = _box_of(r, boxes, box_of)
		if b not in out:
			continue
		c, st = out[b], _status(r)
		if getdate(r.communication_date) == today:
			c["today"] += 1
			c["leads_today"] += st == "Lead made"
			c["replied_today"] += st == "Replied"
		if st == "New":
			c["waiting"] += 1
			c["late"] += r.communication_date < add_to_date(now, hours=-2)
			c["day_late"] += r.communication_date < add_to_date(now, days=-1)
	return out


def inbox(user: str, box: str | None = None, q: str | None = None, start: int = 0, limit: int = 100) -> dict:
	"""All mails received in the person's team mailboxes (SK 27-Oct: "all mail need to show on respective app"),
	newest first, with their status; Show more loads the next 100, search finds any."""
	boxes = boxes_for(user)
	if not boxes:
		return {"boxes": [], "mails": [], "counts": []}
	want = [box] if box in boxes else boxes
	filters = {}
	if (q or "").strip():
		filters["subject"] = ["like", f"%{q.strip()}%"]
	extra = ["subject", "sender", "sender_full_name", "text_content", "content", "sk_taken_by", "reference_name", "has_attachment"]
	rows = _received(want, fields=extra, filters=filters, limit=int(limit) + 1, start=int(start))
	if (q or "").strip() and len(rows) <= int(limit):  # also by sender
		seen = {r.name for r in rows}
		rows += [r for r in _received(want, fields=extra, filters={"sender": ["like", f"%{q.strip()}%"]}, limit=int(limit))
			if r.name not in seen]
	more = len(rows) > int(limit)
	rows = rows[:int(limit)]
	box_of, names, out = _account_boxes(), {}, []
	from sk_app.lead_sources import source_of

	for r in rows:
		r["box"] = _box_of(r, want, box_of)
		if r["box"] not in want:  # moved to another team
			continue
		r["status"] = _status(r)
		if r.sk_taken_by and r.sk_taken_by not in names:
			names[r.sk_taken_by] = frappe.utils.get_fullname(r.sk_taken_by)
		r["taken_by_name"] = names.get(r.sk_taken_by)
		r["preview"] = (r.text_content or strip_html(r.content or ""))[:200]
		r.pop("content", None)
		r.pop("text_content", None)
		r["source"] = source_of(r.sender, r.subject)
		out.append(r)
	c = counts(boxes)
	return {"boxes": boxes, "box": box if box in boxes else None, "mails": out, "more": more,
		"new": sum(x["waiting"] for x in c.values()), "counts": list(c.values()),
		"all_boxes": sorted(team_boxes())}


def read(user: str, comm: str) -> dict:
	row = _check(user, comm)
	doc = frappe.db.get_value("Communication", comm, ["content", "text_content", "communication_date", "sender_full_name"], as_dict=True)
	files = frappe.get_all("File", filters={"attached_to_doctype": "Communication", "attached_to_name": comm},
		fields=["file_name", "file_url"])
	return {**row, "text": (doc.text_content or strip_html(doc.content or ""))[:6000], "date": str(doc.communication_date),
		"from_name": doc.sender_full_name, "files": files, "people": people_of(row.box),
		"move_to": [b for b in sorted(team_boxes()) if b != row.box]}


def _set(comm: str, **values):
	frappe.db.set_value("Communication", comm, values, update_modified=False)


def take(user: str, comm: str) -> dict:
	row = _check(user, comm)
	if row.sk_taken_by and row.sk_taken_by != user and row.sk_mail_status == "Taken":
		frappe.throw(_("{0} has already taken this mail").format(frappe.utils.get_fullname(row.sk_taken_by)))
	_set(comm, sk_mail_status="Taken", sk_taken_by=user)
	return {"ok": True}


def give(user: str, comm: str, to_user: str) -> dict:
	"""The team's manager gives a mail to one person."""
	row = _check(user, comm)
	if to_user not in {p.user for p in people_of(row.box)}:
		frappe.throw(_("Pick a person of this mailbox"))
	_set(comm, sk_mail_status="Taken", sk_taken_by=to_user)
	from sk_app.store import _todo

	_todo(to_user, "Communication", comm, f"Mail to answer: {row.subject or ''}"[:140])
	return {"ok": True}


def not_a_lead(user: str, comm: str) -> dict:
	_check(user, comm)
	_set(comm, sk_mail_status="Not a lead", sk_taken_by=user)
	return {"ok": True}


def make_lead(user: str, comm: str, segment: str | None = None) -> dict:
	"""Unknown sender → a CRM Lead owned by the person (known customer → note on the earlier lead)."""
	from sk_app import lead_sources

	row = _check(user, comm)
	if row.reference_doctype in ("CRM Lead", "CRM Deal") and row.reference_name:
		return {"lead": row.reference_name, "new": False}
	doc = frappe.db.get_value("Communication", comm, ["content", "text_content", "sender", "sender_full_name"], as_dict=True)
	source = lead_sources.source_of(doc.sender, row.subject) or "Email"
	data = lead_sources.parse_mail(row.subject, doc.text_content or doc.content, source)
	if source == "Email":
		data["email"] = data.get("email") or (doc.sender or "").strip()
		data["first_name"] = doc.sender_full_name or data["first_name"]
	if segment:
		data["segment"] = segment
	res = lead_sources.make_lead(data, source, owner=user, note=f"From mail to {row.box}: {row.subject or ''}")
	_set(comm, reference_doctype="CRM Lead", reference_name=res["lead"], sk_mail_status="Lead made", sk_taken_by=user)
	return res


def reply(user: str, comm: str, message: str) -> dict:
	"""Reply from the team mailbox, signed with the person's name and mobile; kept on the lead when there is one."""
	from frappe.core.doctype.communication.email import _make

	row = _check(user, comm)
	if not (message or "").strip():
		frappe.throw(_("Please write or speak the reply"))
	sender = row.box
	if not frappe.db.exists("Email Account", {"email_id": sender, "enable_outgoing": 1}):
		# a mail moved to a team without its own mail ID (Purchase) is answered from the mailbox that received it
		sender = frappe.db.get_value("Email Account", {"name": row.email_account, "enable_outgoing": 1}, "email_id") if row.email_account else None
	if not sender:
		frappe.throw(_("{0} cannot send mail yet. Please ask the admin to switch on sending for it in ERPNext.").format(row.box))
	mobile = frappe.db.get_value("User", user, "mobile_no") or ""
	sign = f"\n\n--\n{frappe.utils.get_fullname(user)}{(' · ' + mobile) if mobile else ''}\nSK Ind Tech Solutions Pvt Ltd"
	html = "<br>".join(frappe.utils.escape_html(line) for line in (message.strip() + sign).splitlines())
	subject = row.subject or ""
	if not subject.lower().startswith("re:"):
		subject = "Re: " + subject
	res = _make(doctype=row.reference_doctype, name=row.reference_name, content=html, subject=subject, sender=sender,
		sender_full_name=frappe.utils.get_fullname(user), recipients=row.sender, send_email=1, in_reply_to=comm)
	_set(comm, sk_mail_status="Replied", sk_taken_by=user)
	if row.reference_doctype in ("CRM Lead", "CRM Deal"):
		from sk_app.writers.lead import _mark_first_response

		_mark_first_response(row.reference_doctype, row.reference_name)
	return {"name": res.get("name") if isinstance(res, dict) else res}


def badges(user: str) -> dict:
	"""Mail icon: mails waiting (New); mail_late: still New after 1 day (Decide Now)."""
	try:
		c = counts(boxes_for(user)).values()
	except Exception:
		return {}
	out = {"mail": sum(x["waiting"] for x in c), "mail_late": sum(x["day_late"] for x in c)}
	return {k: v for k, v in out.items() if v}


def move(user: str, comm: str, to_box: str) -> dict:
	"""SK 27-Oct: a customer enquiry that came to info@ (or any box) is moved to the right team with one tap."""
	row = _check(user, comm)
	to_box = (to_box or "").strip().lower()
	if to_box not in team_boxes() or to_box == row.box:
		frappe.throw(_("Pick the team mailbox to move it to"))
	if not _has_box_field():
		frappe.throw(_("Please update the site first"))
	_set(comm, sk_box=to_box, sk_mail_status="New", sk_taken_by=None)
	frappe.get_doc({"doctype": "Comment", "comment_type": "Info", "reference_doctype": "Communication", "reference_name": comm,
		"content": f"Moved from {row.box} to {to_box} by {frappe.utils.get_fullname(user)}"}).insert(ignore_permissions=True)
	_notify([p.user for p in people_of(to_box)], f"Mail moved to {to_box}: {row.subject or ''}", "Communication", comm)
	return {"box": to_box}


def _notify(users, subject: str, doctype=None, name=None):
	for u in set(users):
		try:
			frappe.get_doc({"doctype": "Notification Log", "for_user": u, "type": "Alert", "subject": subject[:140],
				"document_type": doctype, "document_name": name}).insert(ignore_permissions=True)
		except Exception:
			frappe.log_error("SK App mail notification")


def link_known():
	"""Scheduler, every 5 minutes: a mail from a customer who is already a lead or deal goes onto that lead / deal and
	to its owner (SK 27-Oct: ownership is kept, all communication through ERPNext and the app)."""
	if not frappe.db.exists("DocType", "CRM Lead"):
		return 0
	boxes = list(team_boxes())
	if not boxes:
		return 0
	rows = _received(boxes, since=add_days(now_datetime(), -2), by="creation", fields=["sender", "subject"],
		filters={"sk_mail_status": ["in", ["", None, "New"]]})
	box_of = _account_boxes()
	linked = 0
	from sk_app.lead_mail_rules import private_or_internal

	for r in rows:
		if r.reference_doctype in ("CRM Lead", "CRM Deal") or not r.sender or r.sender.lower() in boxes:
			continue
		if private_or_internal(r.sender, r.subject, boxes) or _staff_or_supplier(r.sender.strip().lower()):
			continue  # SK 23-Nov: our own, staff, supplier, salary / PF / password mails never go to sales
		ref = _known(r.sender.strip().lower())
		if not ref:
			continue
		doctype, name, owner = ref
		# SK 26-Nov ("Rushi is only linked with cabin@, why other mail id data is taken with him"): the mail goes onto the
		# lead / deal always, but to its owner only when it came to a box the owner works on
		box = _box_of(r, boxes, box_of)
		if owner and box and box not in boxes_for(owner):
			owner = None
		values = {"reference_doctype": doctype, "reference_name": name}
		if owner:
			values.update(sk_mail_status="Taken", sk_taken_by=owner)
		_set(r.name, **values)
		if owner:
			mail_todo(owner, doctype, name, r.subject)
		linked += 1
	return linked


MAIL_TODO = "Customer mail: "


def mail_todo(user: str, doctype: str, name: str, subject: str | None):
	"""SK 23-Nov: ONE open "Customer mail" task per lead / deal per person (before: a new one on every mail and every
	re-read; junk lead 01206 had 66). A newer mail updates the open task's text."""
	text = f"{MAIL_TODO}{subject or ''}"[:140]
	have = frappe.db.get_value("ToDo", {"allocated_to": user, "reference_type": doctype, "reference_name": name, "status": "Open",
		"description": ["like", MAIL_TODO + "%"]})
	if have:
		frappe.db.set_value("ToDo", have, {"description": text, "date": frappe.utils.nowdate()}, update_modified=False)
		return have
	from sk_app.store import _todo

	_todo(user, doctype, name, text)


def _staff_or_supplier(email: str) -> bool:
	"""An address of our own people (login / employee mail) or of a supplier: never a lead, never a customer task."""
	if frappe.db.exists("User", {"email": email, "enabled": 1, "user_type": "System User"}):
		return True
	for f in ("personal_email", "company_email", "prefered_email"):
		if frappe.get_meta("Employee").has_field(f) and frappe.db.exists("Employee", {f: email}):
			return True
	if _supplier_of(email):
		return True
	contact = frappe.db.get_value("Contact Email", {"email_id": email, "parenttype": "Contact"}, "parent")
	return bool(contact and frappe.db.exists("Dynamic Link", {"parenttype": "Contact", "parent": contact, "link_doctype": ["in", ["Supplier", "Employee"]]}))


def _same_mail_lead(email: str, subject: str | None) -> tuple | None:
	"""SK 23-Nov duplicate check: a lead already made from a mail of this sender with the same subject (a re-read of the
	same mail) gets the mail instead of a second lead. A new enquiry on another date still makes a new lead (KF-04801)."""
	subj = (subject or "").strip()
	if not subj:
		return None
	lead = frappe.db.get_value("Communication", {"sender": ["like", f"%{email}%"], "subject": subj, "reference_doctype": "CRM Lead",
		"reference_name": ["is", "set"]}, "reference_name")
	if lead and frappe.db.exists("CRM Lead", lead):
		return ("CRM Lead", lead, frappe.db.get_value("CRM Lead", lead, "lead_owner"))
	return None


def _known(email: str):
	if frappe.get_meta("CRM Deal").has_field("email"):
		d = frappe.db.get_value("CRM Deal", {"email": email}, ["name", "deal_owner"], order_by="modified desc")
		if d:
			return ("CRM Deal", d[0], d[1])
	d = frappe.db.get_value("CRM Lead", {"email": email, "converted": 0}, ["name", "lead_owner"], order_by="modified desc")
	return ("CRM Lead", d[0], d[1]) if d else None


def _known_today(email: str):
	"""For a new enquiry mail (SK 7-Nov, KF-04801): an open deal of this e-mail any time, else only a lead made TODAY;
	a lead from another date is not reused, the mail becomes a new lead."""
	from sk_app.double_rules import day_window

	if frappe.get_meta("CRM Deal").has_field("email"):
		d = frappe.db.get_value("CRM Deal", {"email": email}, ["name", "deal_owner"], order_by="modified desc")
		if d:
			return ("CRM Deal", d[0], d[1])
	d = frappe.db.get_value("CRM Lead", {"email": email, "creation": ["between", list(day_window(now_datetime()))]}, ["name", "lead_owner"],
		order_by="modified desc")
	return ("CRM Lead", d[0], d[1]) if d else None


def remind():
	"""Hourly: a mail still New after 2 hours reminds its team (ERPNext bell + the app's Mail badge)."""
	for box, c in counts(list(team_boxes())).items():
		if c["late"]:
			_notify([p.user for p in people_of(box)], f"{c['late']} mail(s) waiting over 2 hours in {box}")


# SK 27-Oct: "need to collect all relevant lead data & other & process": an enquiry mail to a sales box becomes a lead
# by itself; vendor offers, bank mails, newsletters and spam stay in the box for a person to mark.
# SK 26-Nov: sales@ mails never become leads by themselves (a person makes the lead from the mail in the app); Rushi gets
# only cabin@ mail leads, service@ ones go to the Non-Cabin owner
LEAD_BOXES = ("cabin@skind.tech", "service@skind.tech")
# segment of a mail lead when its words do not tell (SK 23-Nov checker): cabin@ = Cabin, sales@ / service@ = Non-Cabin
BOX_SEGMENT = {"cabin@skind.tech": "Standard Cabin (GI / ACP)", "sales@skind.tech": "Other", "service@skind.tech": "Other"}
ENQUIRY_WORDS = ("enquiry", "inquiry", "quotation", "quote", "requirement", "required", "cabin", "container", "porta cabin", "portable",
	"site office", "labour camp", "labor camp", "lgsf", "prefab", "modular", "toilet", "machine shifting", "shifting",
	"rigging", "dismantl", "relocation", "job work", "machining", "price", "budget")
NOT_LEAD_WORDS = ("invoice", "payment", "statement", "newsletter", "unsubscribe", "otp", "password", "offer for you",
	"webinar", "receipt", "order confirmation", "job application", "resume", "cv ")
NOT_LEAD_SENDERS = ("noreply", "no-reply", "donotreply", "mailer-daemon", "notification", "alerts@", "@skind.tech",
	# hosting / software / bank system mails are never enquiries (6-Nov: a Hostinger mail became lead CRM-LEAD-2026-03392)
	"hostinger", "@google.com", "@frappe", "@razorpay", "support@", "billing@", "hello@", "team@", "newsletter", "mailer@")


COMPLAINT_WORDS = ("complaint", "complain", "leak", "seepage", "damage", "broken", "not working", "defect", "rust", "crack",
	"repair", "warranty", "poor quality", "not satisfied", "dissatisf", "replace", "problem with", "issue with", "delay in delivery",
	"still not", "no response")


# SK 23-Dec (auto quote from mail, item 1): Continual's three RFQ mails were filed as Complaint because the mail asked us
# to "Mention Warranty". A request for quotation, or a cabin size like 4 x 4 x 8, is an enquiry first; words such as
# "urgent", "requirement" or "warranty" never turn an RFQ into a complaint.
RFQ_WORDS = ("request for quotation", "request for quote", "rfq", "quotation for", "send quotation", "send your quotation",
	"share your quotation", "share quotation", "best quotation", "competitive quotation", "kindly quote", "please quote",
	"quote for", "best rate", "best price", "your best offer")
SIZE_RE = re.compile(r"\b\d{1,3}(?:\.\d)?\s*(?:ft|feet|')?\s*[x×*]\s*\d{1,3}(?:\.\d)?\b", re.I)


def is_rfq(subject: str | None, text: str | None) -> bool:
	body = f"{subject or ''}\n{(text or '')[:3000]}".lower()
	return any(w in body for w in RFQ_WORDS) or bool(SIZE_RE.search(body))


def is_enquiry(sender: str | None, subject: str | None, text: str | None) -> bool:
	return mail_kind(sender, subject, text) == "lead"


def mail_kind(sender: str | None, subject: str | None, text: str | None) -> str:
	"""SK 27-Oct: "any customer complaint will also go in lead, need to read by AI & decide this is lead or not".
	Claude reads the mail when the company has added its key; until then free word rules: lead / complaint / other."""
	s, body = (sender or "").lower(), f"{subject or ''}\n{(text or '')[:3000]}".lower()
	if not s or any(w in s for w in NOT_LEAD_SENDERS):
		return "other"
	if is_rfq(subject, text):
		return "lead"
	from sk_app import claude

	kind = claude.mail_kind(subject or "", text or "")
	if kind:
		return kind
	if any(w in body for w in COMPLAINT_WORDS):
		return "complaint"
	if any(w in body for w in NOT_LEAD_WORDS):
		return "other"
	return "lead" if any(w in body for w in ENQUIRY_WORDS) else "other"


def _customer_of(email: str) -> str | None:
	"""An ERPNext Customer whose contact has this e-mail: a customer already, never a new lead."""
	contact = frappe.db.get_value("Contact Email", {"email_id": email, "parenttype": "Contact"}, "parent")
	if not contact:
		return None
	return frappe.db.get_value("Dynamic Link", {"parenttype": "Contact", "parent": contact, "link_doctype": "Customer"}, "link_name")


# SK 23-Nov: a mail becomes a lead only when it was written in the last 3 days. On 22-Nov the one-time re-read of the
# last 250 mails per mailbox (read + unread fix) made ~45 leads from old mails and an assignment mail for each.
RECENT_DAYS = 3


def auto_leads() -> int:
	"""Every 5 minutes, after link_known: enquiry mails from new senders to sales@ / cabin@ / service@ become CRM leads
	with the usual owner (cabin → Rushi, digital → Pranali, non-cabin / service@ → Aditya)."""
	from sk_app import lead_sources

	if not frappe.db.exists("DocType", "CRM Lead"):
		return 0
	boxes = [b for b in LEAD_BOXES if b in team_boxes()]
	if not boxes:
		return 0
	box_of, made = _account_boxes(), 0
	for r in _received(boxes, since=add_days(now_datetime(), -2), by="creation", fields=["sender", "sender_full_name", "subject", "text_content", "content"],
			filters={"sk_mail_status": ["in", ["", None, "New"]], "communication_date": [">=", add_days(now_datetime(), -RECENT_DAYS)]}):
		made += _lead_from(r, boxes, box_of)
	return made


def _lead_from(r, boxes, box_of) -> int:
	"""One received mail -> CRM lead (or a link to the known lead / deal, or the Complaint box)."""
	from sk_app import lead_sources

	if r.reference_doctype in ("CRM Lead", "CRM Deal") or lead_sources.source_of(r.sender, r.subject) \
			or _box_of(r, boxes, box_of) not in boxes:
		return 0  # on a lead already, a portal mail (lead_sources.scan), or moved to another team (supplier → Purchase)
	from sk_app.lead_mail_rules import private_or_internal

	sender = (r.sender or "").strip().lower()
	if private_or_internal(sender, r.subject, boxes) or _staff_or_supplier(sender):
		return 0  # SK 23-Nov: our own, staff, supplier, salary / PF / password mails are never leads
	text = lead_sources.mail_text(r.text_content, r.content)  # PR D: the part that holds the mail
	kind = mail_kind(r.sender, r.subject, text)
	customer = _customer_of(r.sender.strip().lower()) if kind == "lead" else None
	if kind == "complaint" or (customer and not is_rfq(r.subject, text)):
		# a complaint (or a mail from an existing customer) is never a lead: the team registers it in Complaints
		_set(r.name, sk_mail_status="Complaint" if kind == "complaint" else "New")
		if kind == "complaint":
			box = _box_of(r, boxes, box_of)
			_notify([p.user for p in people_of(box)], f"Customer complaint by mail ({box}): {r.subject or ''}", "Communication", r.name)
		return 0
	if kind != "lead":
		return 0
	try:
		data = lead_sources.parse_mail(r.subject, text, "Email")
		if "@skind.tech" in (data.get("email") or "").lower():
			data["email"] = None  # our own address printed in the mail is not the customer's
		# SK 23-Nov (live error every 4 min): a signature line "*E-mail :** x@y.com *" gave "** x@y.com *"; only the
		# plain address is kept, else the sender's
		found = re.findall(r"[\w.+-]+@[\w-]+\.[\w.-]+", data.get("email") or "")
		data["email"] = (found[0].strip(".") if found else "") or r.sender.strip()
		if any(w in data["email"].lower() for w in NOT_LEAD_SENDERS):
			return 0
		# PR D (SK 15-Nov): "Purchase" from purchase@gurudattaforging.com is not a person; the company comes from the domain
		from sk_app.lead_mail_rules import sender_name

		person, company = sender_name(r.sender_full_name, r.sender, data.get("organization"))
		data["first_name"] = person or data["first_name"] or company or "Enquiry"
		data["organization"] = data.get("organization") or company
		box = _box_of(r, boxes, box_of)
		# SK 23-Nov checker: a mail lead always has a segment: the words of the mail first, else the box it came to
		from sk_app.segments import sub_of

		data["segment"] = sub_of(data.get("segment")) or lead_sources.segment_of(f"{r.subject or ''} {text}") or BOX_SEGMENT.get(box)
		sks = frappe.get_cached_doc("SK App Settings")
		owner = sks.get("lead_owner_noncabin") if box == "service@skind.tech" else sks.get("lead_owner_cabin") if box == "cabin@skind.tech" else None
		if customer:  # SK 23-Dec: an RFQ from an existing customer goes to that customer's own salesperson (Continual -> Swati)
			from sk_app.sales_owner import deal_owner_of

			owner = deal_owner_of(customer) or owner
			data["organization"] = frappe.db.get_value("Customer", customer, "customer_name") or data.get("organization")
		# SK 27-Oct: "need to confirm that this is new lead": an existing lead / deal (any age) of the same e-mail gets
		# the mail instead; a new one says it came by itself so the owner confirms it (else Junk Lead)
		known = _known_today(data["email"].lower()) or _same_mail_lead(sender, r.subject)
		if known:
			_set(r.name, reference_doctype=known[0], reference_name=known[1], sk_mail_status="Taken", sk_taken_by=known[2])
			return 0
		res = lead_sources.make_lead(data, "Email", owner=owner, note=f"Auto lead from mail to {box}: {r.subject or ''}\n"
			"Please confirm: call the customer; if it is not a real new enquiry, set status Junk Lead.")
		_set(r.name, reference_doctype="CRM Lead", reference_name=res["lead"], sk_mail_status="Lead made")
		return 1 if res["new"] else 0
	except Exception:
		frappe.log_error(f"SK App lead from mail {r.name}")
	return 0


def resort_rfq(names=(), days: int = 30) -> int:
	"""RFQ mails filed as Complaint (before the 23-Dec word fix): the named ones are read again into a lead; any other
	recent one goes back to New for its team."""
	boxes = [b for b in LEAD_BOXES if b in team_boxes()]
	box_of, n = _account_boxes(), 0
	fields = ["name", "sender", "sender_full_name", "subject", "text_content", "content", "reference_doctype", "email_account",
		"recipients", "cc"]
	fields = [f for f in fields if frappe.get_meta("Communication").has_field(f) or f in ("name",)]
	if frappe.get_meta("Communication").has_field("sk_box"):
		fields.append("sk_box")
	rows = frappe.get_all("Communication", filters={"sk_mail_status": "Complaint", "sent_or_received": "Received",
		"communication_date": [">=", add_days(now_datetime(), -days)]}, fields=fields, limit=0)
	named = frappe.get_all("Communication", filters={"name": ["in", list(names) or [""]]}, fields=fields)
	from sk_app import lead_sources

	for r in {x.name: x for x in rows + named}.values():
		text = lead_sources.mail_text(r.text_content, r.content)
		if not is_rfq(r.subject, text):
			continue
		_set(r.name, sk_mail_status="New")
		if r.name in names and boxes:
			r.sk_mail_status = "New"
			n += _lead_from(r, boxes, box_of)
	return n


SUPPLIER_WORDS = ("proforma", "pro forma", "our quotation", "our offer", "price list", "dispatched", "dispatch details", "e-way bill",
	"eway bill", "delivery challan", "lorry receipt", "your purchase order", "your po", "against po", "po no", "material ready",
	"tax invoice", "our invoice", "payment reminder", "outstanding", "ledger confirmation")
BILL_WORDS = ("tax invoice", "our invoice", "payment reminder", "outstanding", "ledger confirmation")


def _supplier_of(email: str) -> str | None:
	if frappe.db.exists("Supplier", {"email_id": email}):
		return frappe.db.get_value("Supplier", {"email_id": email}, "name")
	contact = frappe.db.get_value("Contact Email", {"email_id": email, "parenttype": "Contact"}, "parent")
	if not contact:
		return None
	return frappe.db.get_value("Dynamic Link", {"parenttype": "Contact", "parent": contact, "link_doctype": "Supplier"}, "link_name")


def route_suppliers() -> int:
	"""Every 5 minutes (SK 27-Oct: "if any supplier mail need to go respectively ... with purchase"): a mail from an ERPNext
	supplier, or one that reads like a supplier's (quotation, dispatch, e-way bill, PO, invoice), moves to Purchase; a bill or
	payment mail also alerts Accounts."""
	boxes = [b for b in team_boxes() if b != PURCHASE_BOX]
	if PURCHASE_BOX not in team_boxes() or not boxes or not _has_box_field():
		return 0
	box_of, moved = _account_boxes(), 0
	for r in _received(boxes, since=add_days(now_datetime(), -2), by="creation", fields=["sender", "subject", "text_content", "content"],
			filters={"sk_mail_status": ["in", ["", None, "New"]], "sk_box": ["is", "not set"]}):
		if r.reference_doctype in ("CRM Lead", "CRM Deal") or not r.sender:
			continue
		sender = r.sender.strip().lower()
		if any(w in sender for w in NOT_LEAD_SENDERS):
			continue
		body = f"{r.subject or ''}\n{(r.text_content or strip_html(r.content or ''))[:3000]}".lower()
		supplier = _supplier_of(sender)
		if not supplier and not any(w in body for w in SUPPLIER_WORDS):
			continue
		_set(r.name, sk_box=PURCHASE_BOX, sk_mail_status="New", sk_taken_by=None)
		if supplier and r.reference_doctype in (None, ""):
			_set(r.name, reference_doctype="Supplier", reference_name=supplier)
		_notify([p.user for p in people_of(PURCHASE_BOX)], f"Supplier mail{' from ' + supplier if supplier else ''}: {r.subject or ''}",
			"Communication", r.name)
		if any(w in body for w in BILL_WORDS):
			_notify([p.user for p in people_of("acc@skind.tech")], f"Supplier bill / payment mail: {r.subject or ''}", "Communication", r.name)
		moved += 1
	return moved


# ---------- SK 21-Nov: every incoming mailbox reads ALL mails (read + unread) ----------

def fetch_all_on() -> bool:
	s = frappe.get_cached_doc("SK App Settings")
	return bool(s.get("fetch_all_mails")) if frappe.get_meta("SK App Settings").has_field("fetch_all_mails") else False


def ensure_fetch_all() -> list[dict]:
	"""after_migrate + nightly: each enabled IMAP incoming Email Account is set to sync ALL mails, not only unread ones
	(a mail opened in Outlook / Gmail first never reached ERPNext). The first switch re-reads the recent mails once
	(uidvalidity cleared, initial_sync_count from SK App Settings); Frappe skips any mail whose Message-ID is already a
	Communication of that account, so nothing is doubled. Off when SK App Settings "fetch_all_mails" is unticked."""
	if not fetch_all_on():
		return []
	count = str(frappe.get_cached_doc("SK App Settings").get("mail_backfill_count") or "250")
	done = []
	for a in frappe.get_all("Email Account", filters={"enable_incoming": 1},
			fields=["name", "use_imap", "email_sync_option", "initial_sync_count"]):
		if not a.use_imap:
			done.append({"account": a.name, "result": "POP: cannot read already-read mails, set IMAP"})
			continue
		if a.email_sync_option == "ALL":
			continue
		values = {"email_sync_option": "ALL", "uidvalidity": None, "uidnext": 0}
		if count in ("100", "250", "500"):
			values["initial_sync_count"] = count
		frappe.db.set_value("Email Account", a.name, values, update_modified=False)
		if frappe.db.exists("DocType", "IMAP Folder"):
			frappe.db.sql("update `tabIMAP Folder` set uidvalidity=NULL, uidnext=0 where parent=%s", a.name)
		done.append({"account": a.name, "result": f"ALL, re-read last {count} once"})
	if done:
		frappe.db.commit()
		frappe.get_doc({"doctype": "SK Rule Log", "module": "Mail", "rule": "fetch_all_mails", "mode": "Fixed",
			"detail": json.dumps(done)[:1000]}).insert(ignore_permissions=True) if frappe.db.exists("DocType", "SK Rule Log") else None
		frappe.db.commit()
	return done


def quiet_auto_assignment(doc, method=None):
	"""Notification Log before_insert (SK 23-Nov: service@ got ~40 "Administrator assigned a new task CRM Lead" mails).
	A lead / deal given to its owner by the automatic mail scan stays a bell notice in the app and on Home, without an
	e-mail. ("Alert" notices never e-mail; a person who assigns a lead by hand still sends the normal mail.)"""
	if doc.get("type") == "Assignment" and doc.get("from_user") in (None, "", "Administrator") \
			and doc.get("document_type") in ("CRM Lead", "CRM Deal"):
		doc.type = "Alert"
