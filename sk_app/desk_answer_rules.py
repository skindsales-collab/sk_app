"""Instant desk answer (SK 8-Dec "instant only"): the moment a person saves a Problem / Question on the desk, the app
answers from what is already saved (FAQ / manual items, training lessons, Known Facts, past solved requests of the
same role). Pure rules (no Frappe), so they are unit tested; desk_answer.py reads the records and calls these."""

from __future__ import annotations

from sk_app.ready_rules import words

PENDING = ("Got it. Claude will reply here within a few minutes.",
	"मिळाले. Claude काही मिनिटांत इथेच उत्तर देईल.")
NOT_YOUR_ROLE = ("This question is outside of your role / profile.",
	"हा प्रश्न तुमच्या रोल / प्रोफाइलच्या बाहेरचा आहे.")
FOR_ALL = ("All", "", None)
MIN_HITS = 2        # at least two real words in common
MIN_COVER = 0.5     # and half of the question's words found in the saved answer
OUTSIDE_COVER = 0.6  # a match in another role must be clearer before we say "outside your role"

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


def best(question: str, items: list, functions: list, boss: bool = False) -> dict:
	"""items: dicts with title, body, fn (function / role), source, answer_en, answer_mr.
	Returns {"state": "answered", item...} / {"state": "outside"} / {"state": "pending"}."""
	mine, other = None, None
	for it in items:
		common, hits, cover = score(question, it.get("title") or "", it.get("body") or "")
		if common < MIN_HITS or cover < MIN_COVER:
			continue
		key = (cover, hits)
		if in_role(it.get("fn"), functions, boss):
			if not mine or key > mine[0]:
				mine = (key, it)
		elif cover >= OUTSIDE_COVER and (not other or key > other[0]):
			other = (key, it)
	if mine:
		return {"state": "answered", **mine[1]}
	if other:
		return {"state": "outside", "source": other[1].get("source"), "answer_en": NOT_YOUR_ROLE[0], "answer_mr": NOT_YOUR_ROLE[1]}
	return {"state": "pending", "answer_en": PENDING[0], "answer_mr": PENDING[1]}
