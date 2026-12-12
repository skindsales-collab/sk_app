"""Instant desk answer (SK 8-Dec "instant only"): the moment a person saves a Problem / Question on the desk, the app
answers from what is already saved (FAQ / manual items, training lessons, Known Facts, past solved requests of the
same role). Pure rules (no Frappe), so they are unit tested; desk_answer.py reads the records and calls these."""

from __future__ import annotations

from sk_app.ready_rules import words

PENDING = ("Got it. Claude will reply here within 1 hour.",
	"मिळाले. Claude 1 तासाच्या आत इथेच उत्तर देईल.")
NOT_YOUR_ROLE = ("This question is outside of your role / profile.",
	"हा प्रश्न तुमच्या रोल / प्रोफाइलच्या बाहेरचा आहे.")
FOR_ALL = ("All", "", None)
MIN_HITS = 2        # at least two real words in common
MIN_COVER = 0.5     # and half of the question's words found in the saved answer
OUTSIDE_COVER = 0.6  # a match in another role must be clearer before we say "outside your role"
HOWTO_COVER = 0.75  # SK 9-Dec (ISS-2026-00049): a "how / where" question takes a saved text only on a clear match, else Claude
HOW_WORDS = {"how", "where", "kasa", "kashi", "kase", "kuthe", "kuthay", "kaha", "kaise", "kidhar", "कसे", "कसा", "कशी", "कुठे"}
SALES_SIDE = ("Sales", "Marketing", "Machine Shifting", "Design")
# SK 12-Dec Approve Rev2 (ISS-2026-00056 got "outside your role"): cold calling / marketing list is Sales work
COLD_WORDS = {"cold", "calling", "marketing", "kold", "कोल्ड", "मार्केटिंग"}
COLD_FNS = ("Sales", "Marketing", "Machine Shifting")

# SK 9-Dec: exact tap steps for the asker's own screen (checked before the saved texts). Each word group needs one hit.
HOWTO = (
	{"key": "design_status", "fn": SALES_SIDE,
		"groups": ({"design", "drawing", "डिझाइन", "ड्रॉइंग"}, {"status", "where", "kuthe", "kuthay", "kaha", "stage", "स्टेटस", "कुठे", "price"}),
		"en": "Design status is on the deal itself:\n1. Open My Deals and tap the deal.\n2. Under the phone number, the 📐 line shows \"Design: <status>\" "
			"and the Design price once Design has priced it.\n3. The drawing PDF from Design is under Files on the same deal.",
		"mr": "डिझाइन स्टेटस डीलवरच दिसतो:\n1. My Deals उघडा आणि डीलवर टॅप करा.\n2. फोन नंबरखालील 📐 ओळीत \"Design: <स्टेटस>\" आणि डिझाइनने किंमत दिल्यावर "
			"Design price दिसते.\n3. डिझाइनची ड्रॉइंग PDF त्याच डीलच्या Files मध्ये असते."},
	{"key": "make_drawing", "fn": SALES_SIDE,
		"groups": ({"drawing", "design", "layout", "ड्रॉइंग"}, {"make", "create", "prepare", "banvu", "banavu", "banav", "karu", "how", "kasa", "kashi",
			"kase", "send", "बनवू", "बनवायचे", "कसे", "कशी"}),
		"en": "Sales does not draw; Design makes the drawing from your deal:\n1. Open the deal → Customer requirement → Update: size, use, "
			"doors / windows, AC, colour (RAL).\n2. Tap 📐 Make drawing (on the lead after Qualified, or on the cabin deal): it goes to Design.\n3. When Design is done, the drawing PDF appears "
			"under Files and the 📐 Design line changes.\n4. Send it to the customer; after the customer says OK, add a note on the deal.\n"
			"5. Tap Make quotation.",
		"mr": "सेल्स ड्रॉइंग काढत नाही; डिझाइन तुमच्या डीलवरून ड्रॉइंग बनवते:\n1. डील उघडा → Customer requirement → Update: साईझ, वापर, "
			"दारे / खिडक्या, AC, रंग (RAL).\n2. 📐 Make drawing टॅप करा (Qualified नंतर लीडवर, किंवा केबिन डीलवर): ते डिझाइनकडे जाते.\n3. डिझाइनचे काम झाल्यावर ड्रॉइंग PDF Files मध्ये "
			"येते आणि 📐 Design ओळ बदलते.\n4. ती ग्राहकाला पाठवा; ग्राहकाने OK दिल्यावर डीलवर नोट टाका.\n5. Make quotation टॅप करा."},
	{"key": "cold_calling", "fn": COLD_FNS,
		"groups": ({"cold", "kold", "कोल्ड"}, {"call", "calls", "calling", "data", "list", "where", "kuthe", "how", "kasa", "कॉल", "डेटा", "कुठे"}),
		"en": "Cold calling is in the app under My Leads → 🧊 Cold Calling (these are Marketing-list contacts, not leads):\n1. Every Monday "
			"the app gives you that week's calls, 40 a day.\n2. Tap 📞 to call. After the call tap one result: Not picked / Not interested / "
			"Call later (pick the date) / Interested.\n3. Not picked and Call later come back on their date by themselves.\n4. Interested opens "
			"New Lead already filled: add the need (size, site, when) and save. Only then it becomes a lead.",
		"mr": "कोल्ड कॉलिंग अ‍ॅपमध्ये My Leads → 🧊 Cold Calling मध्ये आहे (हे मार्केटिंग यादीतील कॉन्टॅक्ट आहेत, लीड नाहीत):\n1. दर सोमवारी "
			"अ‍ॅप त्या आठवड्याचे कॉल देते, रोज 40.\n2. 📞 दाबून कॉल करा. कॉलनंतर एक निकाल दाबा: उचलला नाही / रस नाही / नंतर कॉल (तारीख निवडा) / "
			"रस आहे.\n3. उचलला नाही आणि नंतर कॉल त्यांच्या तारखेला आपोआप परत येतात.\n4. रस आहे दाबल्यावर New Lead भरलेला उघडतो: गरज "
			"(साईझ, साईट, कधी) लिहा आणि सेव्ह करा. तेव्हाच तो लीड बनतो."},
)


def _raw(question: str) -> set:
	import re

	return set(re.findall(r"[a-z0-9ऀ-ॿ]+", (question or "").lower()))


def is_how(question: str) -> bool:
	return bool(_raw(question) & HOW_WORDS)


def howto(question: str, functions: list, boss: bool = False) -> dict | None:
	"""The step-by-step answer for the asker's role, or None."""
	w = _raw(question) | words(question)
	for h in HOWTO:
		if all(w & g for g in h["groups"]) and (boss or set(functions or []) & set(h["fn"])):
			return {"state": "answered", "key": h["key"], "source": f"howto/{h['key']}", "answer_en": h["en"], "answer_mr": h["mr"]}
	return None

# Known Fact area → the function (role) it belongs to; "App rules" are build rules for Claude, never shown to staff
FACT_AREA = {"Company": "All", "Sales": "Sales", "Finance": "Accounts", "Store": "Stores", "Purchase": "Purchase",
	"Production": "Production", "HR": "HR", "Design": "Design", "Machine Shifting": "Machine Shifting", "Other": "All"}

# questions about the person's own records, answered from live ERPNext data (word sets: any one word of each group)
LIVE = (
	("leave", ({"leave", "leaves", "chutti", "suttee", "sutti", "रजा", "सुट्टी"},)),
	("tasks", ({"task", "tasks", "todo", "todos", "pending", "kaam", "kam", "काम"}, {"my", "mine", "maza", "majha", "mazi", "majhi", "mazya", "माझे", "माझी", "माझ्या"})),
	("quotes", ({"quote", "quotes", "quotation", "quotations"}, {"my", "mine", "maza", "majha", "mazi", "majhi", "mazya", "माझे", "माझी", "माझ्या"})),
)


def live_intent(question: str) -> str | None:
	raw = set((question or "").lower().replace("?", " ").split())
	w = words(question) | raw
	for key, groups in LIVE:
		if all(w & g for g in groups):
			return key
	return None


def score(question: str, title: str, body: str) -> tuple[int, int, float]:
	"""(common, hits, cover): common = distinct words shared; hits counts title words double (for ranking);
	cover = share of the question's words found in title or body."""
	q = words(question)
	if not q:
		return 0, 0, 0.0
	t, b = words(title), words(body)
	common = q & (t | b)
	return len(common), 2 * len(q & t) + len(q & (b - t)), len(common) / len(q)


def in_role(fn, functions: list, boss: bool = False) -> bool:
	return boss or fn in FOR_ALL or fn in (functions or [])


def best(question: str, items: list, functions: list, boss: bool = False, strict: bool = False) -> dict:
	"""items: dicts with title, body, fn (function / role), source, answer_en, answer_mr.
	Returns {"state": "answered", item...} / {"state": "outside"} / {"state": "pending"}."""
	mine, other = None, None
	# cold calling / marketing list asked by a sales-side person: always their own work, never "outside your role"
	cold_q = bool(_raw(question) & COLD_WORDS) and bool(set(functions or []) & set(COLD_FNS))
	# low confidence on a how / where question, or on a follow-up ("still not clear ..."): Claude replies instead
	need = HOWTO_COVER if strict or is_how(question) else MIN_COVER
	for it in items:
		common, hits, cover = score(question, it.get("title") or "", it.get("body") or "")
		if common < MIN_HITS or cover < need:
			continue
		key = (cover, hits)
		if in_role(it.get("fn"), functions, boss) or (cold_q and it.get("fn") in SALES_SIDE):
			if not mine or key > mine[0]:
				mine = (key, it)
		elif cover >= OUTSIDE_COVER and (not other or key > other[0]):
			other = (key, it)
	if mine:
		return {"state": "answered", **mine[1]}
	if other and not cold_q:
		return {"state": "outside", "source": other[1].get("source"), "fn": other[1].get("fn"), "answer_en": NOT_YOUR_ROLE[0], "answer_mr": NOT_YOUR_ROLE[1]}
	return {"state": "pending", "answer_en": PENDING[0], "answer_mr": PENDING[1]}
