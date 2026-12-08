"""Ready questions on the Problem desk (SK 3-Dec "approve"): a question asked twice or more from one role becomes a tap
icon for that role, with the saved answer. Pure rules (no Frappe), so they are unit tested."""

from __future__ import annotations

import re

LIMIT = 8
MIN_ASKED = 2
SAME = 0.6  # share of words two questions must have in common to count as the same question

STOP = set("""a an the is are am was were be been to of in on for at by with from and or but not no do does did done how what why
when where which who whom can could should would will shall may might must i me my we our you your it its this that these those
there here please pl plz sir madam ji kindly need want get got give gives show shows showing hai he ka ki ke ko mein me nahi kya
kaise kase ahe aahe nahi kay kasa kashi""".split())

# topic → icon (first match wins); words in English and the Marathi / Hindi words staff type in English letters
TOPICS = (
	("🔐", ("login", "password", "otp", "lock", "locked", "unlock", "code", "mail", "email", "sign")),
	("🧾", ("invoice", "bill", "gst", "gstin", "irn", "eway", "e-way", "tax", "challan")),
	("💰", ("payment", "paid", "pay", "receipt", "advance", "bank", "amount", "money", "outstanding")),
	("📦", ("stock", "store", "material", "item", "issue", "indent", "requisition", "purchase", "po", "grn", "receive")),
	("📐", ("drawing", "design", "rev", "revision", "approval", "approved", "bom")),
	("👥", ("lead", "leads", "deal", "deals", "customer", "quote", "quotation", "indiamart", "follow", "call", "enquiry")),
	("🚚", ("delivery", "dispatch", "vehicle", "transport", "truck", "dn", "deliver")),
)
OTHER = "❓"


def words(text: str) -> set:
	return {w for w in re.findall(r"[a-z0-9ऀ-ॿ]+", (text or "").lower()) if w not in STOP and len(w) > 1}


def same(a: str, b: str) -> bool:
	wa, wb = words(a), words(b)
	if not wa or not wb:
		return False
	return len(wa & wb) / len(wa | wb) >= SAME


def icon(text: str) -> str:
	w = words(text)
	for sign, keys in TOPICS:
		if w & set(keys):
			return sign
	return OTHER


def group(rows: list) -> list:
	"""rows: dicts with question, answer, name, when (newest first). Same questions go in one group (first row = newest)."""
	groups = []
	for r in rows:
		for g in groups:
			if same(r["question"], g[0]["question"]):
				g.append(r)
				break
		else:
			groups.append([r])
	return groups


def ready(rows: list, hidden: set | None = None, limit: int = LIMIT) -> list:
	"""The ready questions: groups asked MIN_ASKED times or more, most asked first, at most `limit`. The answer shown is the
	newest one the person said solved, else the newest one."""
	hidden = hidden or set()
	out = []
	for g in group(rows):
		if len(g) < MIN_ASKED or any(r["name"] in hidden for r in g):
			continue
		best = next((r for r in g if r.get("ok")), g[0])
		out.append({"key": g[0]["name"], "names": [r["name"] for r in g], "question": g[0]["question"], "answer": best["answer"],
			"icon": icon(g[0]["question"]), "asked": len(g), "area": g[0].get("area")})
	out.sort(key=lambda x: -x["asked"])
	return out[:limit]
