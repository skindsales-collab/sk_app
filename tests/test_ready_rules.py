from sk_app import ready_rules as R


def row(name, q, a="ans", ok=False):
	return {"name": name, "question": q, "answer": a, "ok": ok}


def test_same_question_in_other_words():
	assert R.same("How do I make a delivery note?", "how to make delivery note")
	assert not R.same("How do I make a delivery note?", "My login OTP is not coming")


def test_icons_by_topic():
	assert R.icon("OTP not coming on mail") == "🔐"
	assert R.icon("invoice GST wrong") == "🧾"
	assert R.icon("stock of GP sheet") == "📦"
	assert R.icon("drawing revision kaise bheje") == "📐"
	assert R.icon("vehicle number for dispatch") == "🚚"
	assert R.icon("IndiaMART leads of today") == "👥"
	assert R.icon("something else entirely") == R.OTHER


def test_only_repeated_most_asked_first_hidden_and_limit():
	rows = [row("I1", "how to make delivery note", "new"), row("I2", "OTP not coming"), row("I3", "how do I make a delivery note", "old", ok=True),
		row("I4", "otp not coming on login"), row("I5", "OTP is not coming"), row("I6", "one time question")]
	got = R.ready(rows)
	assert [g["key"] for g in got] == ["I2", "I1"]  # OTP asked 3 times first; the one-time question is not there
	assert got[1]["answer"] == "old"  # the answer the person said solved wins
	assert R.ready(rows, hidden={"I3"}) == [got[0]]
	assert len(R.ready([row(f"X{i}", "q", "a") for i in range(3)] * 1, limit=8)) == 0  # stop words only: never grouped
	many = [row(f"{t}{i}", f"{t*3} {t*4} stock") for t in "abcdefghij" for i in range(2)]
	assert len(R.ready(many)) == 8
