"""SK 8-Dec-2026 480-minute day: minutes, plan, score and the 7 AI rules (pure, no site needed)."""

from sk_app import time_rules as R

STD = {k: {"rule": rule, "minutes": m, "max_per_day": cap, "label_en": en, "label_mr": mr}
	for k, _role, en, mr, _src, rule, m, cap, _match in R.SEED}


def ev(key, name, **kw):
	return {"key": key, "doctype": "X", "name": name, **kw}


def test_seed_is_complete_and_bilingual():
	assert len(R.SEED_KEYS) == len(set(R.SEED_KEYS))
	for k, role, en, mr, _src, rule, _m, _cap, _match in R.SEED:
		assert role in R.ROLES and rule in R.RULES, k
		assert en and mr and en != mr, k  # every label in English and Marathi
	for k in ("call_connected", "quotation", "sales_invoice", "job_card", "desk_answer", "dsi", "day_report", "visit", "bank_match"):
		assert k in STD
	assert STD["quotation"]["minutes"] == 30 and STD["quotation_rev"]["minutes"] == 15 and STD["visit"]["minutes"] == 120


def test_call_is_talk_time_plus_two_and_missed_call_two():
	rows, total = R.day_rows([ev("call_connected", "c1", seconds=300), ev("call_missed", "c2")], STD)
	by = {r["activity"]: r for r in rows}
	assert by["call_connected"]["minutes"] == 7 and by["call_missed"]["minutes"] == 2 and total == 9


def test_each_record_counts_once_per_activity_per_day():
	rows, total = R.day_rows([ev("quotation", "Q1"), ev("quotation", "Q1"), ev("quotation", "Q2"), ev("crm_note", "Q1")], STD)
	by = {r["activity"]: r for r in rows}
	assert by["quotation"]["count"] == 2 and by["quotation"]["minutes"] == 60 and by["crm_note"]["count"] == 1
	assert total == 63 and by["quotation"]["example"] == "X Q1"


def test_per_line_and_real_duration():
	rows, _t = R.day_rows([ev("stock_reco", "SR1", lines=25), ev("job_card", "JL1", minutes=95.0), ev("training", "T1", minutes=12)], STD)
	by = {r["activity"]: r["minutes"] for r in rows}
	assert by == {"stock_reco": 25, "job_card": 95, "training": 12}


def test_work_book_capped_at_60_unless_photo():
	evs = [ev("meeting", f"M{i}") for i in range(4)]  # 4 x 30 = 120, cap 60
	rows, total = R.day_rows(evs, STD)
	assert rows[0]["minutes"] == 60 and total == 60
	rows, total = R.day_rows(evs + [ev("meeting", "M9", photo=True)], STD)
	assert rows[0]["minutes"] == 90  # the photo entry is not capped


def test_day_capped_at_480():
	evs = [ev("quotation", f"Q{i}") for i in range(20)]  # 600
	rows, total = R.day_rows(evs, STD)
	assert rows[0]["minutes"] == 600 and total == 480


def test_unknown_or_inactive_activity_is_ignored():
	rows, total = R.day_rows([ev("salary", "S1")], STD)
	assert rows == [] and total == 0


def test_short_desk_reply():
	assert R.is_short_reply("[Claude answer] ok") and R.is_short_reply("Done.")
	assert not R.is_short_reply("[Claude answer] Open Sales Invoice and press Submit")


def test_plan_sort_and_fill_420():
	items = [
		{"title": "old small", "minutes": 30, "age": 20},
		{"title": "big money", "minutes": 30, "value": 500000, "due": "2026-12-20"},
		{"title": "overdue", "minutes": 30, "overdue": True, "due": "2026-12-01"},
		{"title": "due soon", "minutes": 30, "due": "2026-12-10"},
		{"title": "huge", "minutes": 400},
		{"title": "carried", "minutes": 20, "carried": True},
	]
	plan = R.fill_plan(items)
	assert [p["title"] for p in plan][:5] == ["carried", "overdue", "due soon", "big money", "old small"]
	assert sum(p["minutes"] for p in plan) <= R.PLAN_MINUTES and "huge" not in [p["title"] for p in plan]


def test_plan_no_doubles():
	plan = R.fill_plan([{"title": "a", "doctype": "CRM Deal", "name": "D1", "minutes": 10}] * 3)
	assert len(plan) == 1


def test_days_late():
	assert R.days_late("2026-12-05", "2026-12-08") == 3 and R.days_late("", "2026-12-08") == 0


def test_score_weights_and_colours():
	assert R.score(480, 10, 10, 100) == 100
	assert R.score(240, 10, 5, 50) == 50  # 40*.5 + 30*.5 + 30*.5
	assert R.score(0, 10, 0, 0) == 0
	assert R.score(480, 0, 0, None) == 100  # no plan / no target: those parts take the engagement share
	assert (R.colour(80), R.colour(79), R.colour(50), R.colour(49)) == ("green", "amber", "amber", "red")


def test_noon_nudge_only_at_noon_under_120():
	assert R.noon_due(119, 12) and not R.noon_due(120, 12) and not R.noon_due(10, 11)


def test_roles_and_work_types():
	assert R.roles_of(["Sales", "Machine Shifting", "Quality"]) == ["Sales", "Production"]
	assert R.roles_of([]) == ["All"]
	assert "Visit" in R.work_types(["Sales"]) and "Supplier call" in R.work_types(["Purchase"])
	assert all(w in R.WORK_TYPE_MR for f in R.WORK_TYPES.values() for w in f)


def test_ai_rule_1_low_two_days():
	assert R.rule_low_two_days([40, 30], [True, True]) == {"to_hr": False, "pcts": [40, 30]}
	assert R.rule_low_two_days([40, 30], [False, False])["to_hr"]
	assert R.rule_low_two_days([60, 30], [True, True]) is None and R.rule_low_two_days([30], [True]) is None


def test_ai_rule_2_noon_twice():
	assert R.rule_noon_twice(2) and not R.rule_noon_twice(1)


def test_ai_rule_3_busy_low_target():
	assert R.rule_busy_low_target(80, 30) and not R.rule_busy_low_target(60, 30) and not R.rule_busy_low_target(90, None)


def test_ai_rule_4_quote_revised_3_times():
	assert R.rule_quote_revised({"Q1": 3, "Q2": 2}) == ["Q1"]


def test_ai_rule_5_move_late_to_most_free():
	out = R.rule_move_late([{"row": "r1", "late": 3}, {"row": "r2", "late": 1}], {"a": 100, "b": 300, "me": 400}, "me")
	assert out == [{"row": "r1", "late": 3, "to": "b", "free": 300}]
	assert R.rule_move_late([{"row": "r1", "late": 3}], {"me": 100}, "me") == []


def test_ai_rule_6_work_book_heavy():
	assert R.rule_work_book_heavy(120, 200) and not R.rule_work_book_heavy(60, 100) and not R.rule_work_book_heavy(100, 400)


def test_ai_rule_7_top_pattern():
	top = R.rule_top_pattern({"a": {"score": 70, "acts": {"Quotation": 90, "Call": 120, "Visit": 120, "DSI": 15}}, "b": {"score": 40, "acts": {}}})
	assert top["user"] == "a" and top["acts"] == ["Call", "Visit", "Quotation"]
	assert R.rule_top_pattern({"a": {"score": 70, "acts": {}}}) is None


def test_only_active_employee_with_enabled_logins_is_counted():
	# SK 8-Dec live: Aarti's Employee is 'Left' -> no row, no plan, no noon card, not on the Time tab or in the mail
	assert R.is_counted("Active", 1, 1, "a@x")
	assert not R.is_counted("Left", 1, 1, "a@x") and not R.is_counted("Inactive", 1, 1, "a@x") and not R.is_counted(None, 1, 1, "a@x")
	assert not R.is_counted("Active", 0, 1, "a@x") and not R.is_counted("Active", 1, 0, "a@x")
	assert not R.is_counted("Active", 1, 1, "Administrator")
