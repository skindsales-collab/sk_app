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
