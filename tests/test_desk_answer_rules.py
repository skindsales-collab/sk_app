from sk_app import desk_answer_rules as r


def item(title, body, fn="All", src="x"):
	return {"title": title, "body": body, "fn": fn, "source": src, "answer_en": body, "answer_mr": ""}


ITEMS = [
	item("How to make a quotation from a deal", "Open the deal, tap Make quote, check the price and send.", "Sales", "q"),
	item("How to make sales invoice", "Accounts makes the sales invoice from the delivery note.", "Accounts", "inv"),
	item("Login OTP not coming", "Use the mail code or ask admin to reset the OTP.", "All", "otp"),
]


def test_answer_in_own_role():
	out = r.best("how to make quotation from deal?", ITEMS, ["Sales"])
	assert out["state"] == "answered" and out["source"] == "q"


def test_common_item_for_everyone():
	assert r.best("OTP not coming for login", ITEMS, ["Stores"])["source"] == "otp"


def test_outside_role():
	out = r.best("how to make sales invoice", ITEMS, ["Stores"])
	assert out["state"] == "outside" and out["answer_en"] == r.NOT_YOUR_ROLE[0]


def test_boss_sees_every_role():
	assert r.best("how to make sales invoice", ITEMS, [], boss=True)["source"] == "inv"


def test_no_match_is_pending():
	out = r.best("Phone no is showing in price", ITEMS, ["Sales"])
	assert out["state"] == "pending" and out["answer_en"] == r.PENDING[0]


def test_one_word_is_not_enough():
	assert r.best("quotation", ITEMS, ["Sales"])["state"] == "pending"


def test_live_intent():
	assert r.live_intent("what is my leave balance") == "leave"
	assert r.live_intent("माझी रजा किती आहे") == "leave"
	assert r.live_intent("show my pending tasks") == "tasks"
	assert r.live_intent("my quotes status") == "quotes"
	assert r.live_intent("how to make quote") is None
	assert r.live_intent("Phone no is showing in price") is None


# ---- SK 9-Dec: exact tap steps for how / where questions (Swati ISS-2026-00049 / 00050) ----

def test_swati_design_status_gets_the_deal_steps():
	out = r.howto("Where is design status", ["Sales"])
	assert out["key"] == "design_status" and "📐" in out["answer_en"] and "Design price" in out["answer_en"] and "Files" in out["answer_en"]
	assert out["answer_mr"] and out["answer_mr"] != out["answer_en"]


def test_swati_make_drawing_gets_the_design_flow():
	out = r.howto("How I can make the drawing in app", ["Sales"])
	assert out["key"] == "make_drawing"
	for step in ("Customer requirement", "Update", "Make drawing", "Files", "Make quotation"):
		assert step in out["answer_en"]
	assert r.howto("ड्रॉइंग कसे बनवू", ["Sales"])["key"] == "make_drawing"


def test_steps_only_for_the_sales_side():
	assert r.howto("Where is design status", ["Accounts"]) is None
	assert r.howto("Where is design status", ["Accounts"], boss=True)["key"] == "design_status"
	assert r.howto("How to raise an invoice", ["Sales"]) is None


def test_how_question_with_a_weak_match_waits_for_claude():
	items = [{"title": "Drawing must be approved first", "body": "drawing approved before quote in app", "fn": "Sales", "source": "x",
		"answer_en": "drawing must be approved first", "answer_mr": ""}]
	assert r.best("How I can make the drawing in app", items, ["Sales"])["state"] == "pending"  # 2 of 3 words: not sure enough
	assert r.best("drawing approved app", items, ["Sales"])["state"] == "answered"  # not a how / where question: old rule
	assert "1 hour" in r.PENDING[0] and "1 तास" in r.PENDING[1]


def test_outside_answer_names_the_role_for_the_task():
	items = [{"title": "bank statement reconcile tally lines", "body": "", "fn": "Accounts", "source": "x", "answer_en": "a", "answer_mr": ""}]
	out = r.best("reconcile bank statement lines", items, ["Sales"])
	assert out["state"] == "outside" and out["fn"] == "Accounts"


def test_follow_up_uses_a_saved_answer_only_on_a_strong_match():
	net = [item("Daily photo upload fails on site", "Check the mobile network and try again from Site jobs.", "All", "net")]
	assert r.best("photo upload not working", net, ["Sales"])["state"] == "answered"
	assert r.best("photo upload not working", net, ["Sales"], strict=True)["state"] == "pending"


def test_cold_calling_is_sales_work():
	out = r.howto("Where is the cold calling data in app", ["Sales"])
	assert out["key"] == "cold_calling" and "Cold Calling" in out["answer_en"]
	items = [{"title": "cold calling marketing list data upload", "body": "marketing team cold calling data list", "fn": "Marketing",
		"source": "x", "answer_en": "a", "answer_mr": ""}]
	assert r.best("cold calling marketing data list upload", items, ["Sales"])["state"] == "answered"
	assert r.best("cold calling marketing data list upload", items, ["Accounts"])["state"] == "outside"
