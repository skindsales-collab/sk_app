from datetime import date

from sk_app import sales_review_rules as r

TODAY = date(2026, 12, 8)


def test_funnel_drop():
	f = r.funnel([{"key": "a", "count": 100, "value": None}, {"key": "b", "count": 60, "value": None}, {"key": "c", "count": 15, "value": 9.0}])
	assert [x["keep"] for x in f] == [None, 60, 25] and [x["drop"] for x in f] == [None, 40, 75]


def test_win_rate():
	assert r.win_rate(23, 35) == 23 / 58 and r.win_rate(0, 0) == 0


def test_expected_months_and_reach():
	deals = [
		{"name": "old", "value": 100, "quote_date": date(2026, 10, 20)},   # quote > 30 days → this month
		{"name": "new", "value": 100, "quote_date": date(2026, 12, 1)},    # newer quote → next month
		{"name": "early", "value": 100, "quote_date": None},               # not quoted → in 2 months, × reach
		{"name": "blank", "value": 0, "quote_date": None},                 # no value: only counted
	]
	e = r.expected(deals, 0.5, 0.4, TODAY)
	assert e["months"] == [50.0, 50.0, 20.0] and e["no_value"] == 1 and round(e["total"]) == 120


def test_thin():
	assert r.thin([10, 200, 0], 100) == [True, False, True] and r.thin([1], 0) == [False]


def test_wait_bucket():
	assert [r.wait_bucket(d) for d in (5, 8, 16, 31)] == [None, 7, 15, 30]


def test_target_fallback():
	assert r.target_of("Pranali Mane", None) == 1000000 and r.target_of("Swati", 1500000) == 1500000 and r.target_of("Zed", None) == 0


def test_avg_per_day():
	assert r.avg_per_day([7, 0, 0, 0, 0, 0, 0, 7]) == [7.0, 3.5, 2.3, 1.8, 1.4, 1.2, 1.0, 1.0]


def test_suggestions_owner_first_and_limit():
	s = r.suggestions({"waiting": [("Swati", 3, 450000), ("Rahul", 1, 100000), ("Pranali", 2, 900000)], "not_called": [("Swati", 12)],
		"behind": [("Rahul", 20)], "silent": [("Aditya", "GE Power")], "thin": True})
	assert len(s) == 5 and s[0]["owner"] == "Pranali" and all(x["owner"] and x["text"] and x["mr"] for x in s)
