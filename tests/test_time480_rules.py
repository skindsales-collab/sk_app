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


# ---- SK 9-Dec live: the 8:30 plan was 14 old "[No calls by noon]" ToDos (Rahul) instead of his leads ----

def _rahul_items():
	noon = [{"key": f"task:ToDo:t{d}", "title": "[No calls by noon] 0 calls logged by 12 noon. Call your new leads now",
		"doctype": "ToDo", "name": f"t{d}", "minutes": 30, "overdue": True, "due": f"2026-11-{d:02d}", "system": True} for d in range(8, 22)]
	leads = [{"key": f"lead_followup:CRM Lead:L{i}", "title": f"Lead {i}", "doctype": "CRM Lead", "name": f"L{i}", "minutes": 5}
		for i in range(15)]
	deals = [{"key": f"deal:CRM Deal:D{i}", "title": f"Deal {i}", "doctype": "CRM Deal", "name": f"D{i}", "minutes": 10, "value": 100000 * i}
		for i in range(4)]
	return noon + leads + deals


def test_rahul_plan_shows_real_work_and_at_most_one_alert_line():
	plan = R.fill_plan(_rahul_items())
	titles = [p["title"] for p in plan]
	assert sum(1 for t in titles if "No calls by noon" in t) <= 1
	assert {f"Lead {i}" for i in range(15)} <= set(titles) and {f"Deal {i}" for i in range(4)} <= set(titles)
	assert not any(p.get("alert") for p in plan)  # the noon alert is 0 minutes: not work, not in the plan
	assert sum(p["minutes"] for p in plan) == 15 * 5 + 4 * 10  # no padding


def test_samir_reminders_are_one_line_each_with_their_minutes_after_real_work():
	items = [{"title": f"People in the app: {n} made, 2 still without login", "doctype": "ToDo", "name": f"p{n}", "minutes": 30, "overdue": True,
		"due": f"2026-11-{28 + n}"} for n in range(3)]
	items += [{"title": f"[Missed punch] 2026-11-{d}: 14 to check", "doctype": "ToDo", "name": f"m{d}", "minutes": 30, "overdue": True, "due": f"2026-11-{d}"}
		for d in (24, 25, 26)]
	items += [{"title": "📨 Resume to forward: Forward WhatsApp resumes", "doctype": "ToDo", "name": f"r{i}", "minutes": 30, "due": f"2026-12-0{i + 1}"} for i in range(3)]
	items += [{"title": "Desk: printer", "doctype": "Issue", "name": "ISS-1", "minutes": 10}]
	plan = R.fill_plan(items)
	assert plan[0]["title"] == "Desk: printer"
	by = {p["alert"]: p for p in plan if p.get("alert")}
	assert set(by) == {"people_app", "missed_punch", "resume"}
	assert (by["missed_punch"]["minutes"], by["resume"]["minutes"]) == (5, 15)
	assert by["missed_punch"]["name"] == "m26" and "(3 open)" in by["missed_punch"]["title"]  # newest copy only


def test_plan_still_fills_420_from_real_work():
	items = _rahul_items() + [{"title": f"Quote {i}", "doctype": "Quotation", "name": f"Q{i}", "minutes": 30} for i in range(20)]
	plan = R.fill_plan(items)
	assert 415 <= sum(p["minutes"] for p in plan) <= 420 and not any("No calls" in p["title"] for p in plan)


def test_known_scheduler_alerts_group_but_a_given_task_stays():
	items = [{"title": f"Import gaps (source rows not in ERPNext): Old CRM: {d}", "doctype": "ToDo", "name": f"s{d}", "minutes": 30, "due": f"2026-11-{d}"}
		for d in (10, 11)]
	items += [{"title": "Call Mr Patil about the drawing", "doctype": "ToDo", "name": "p1", "minutes": 30}]
	real, alerts = R.group_alerts(items)
	assert [r["name"] for r in real] == ["p1"] and len(alerts) == 1 and alerts[0]["name"] == "s11"


def test_housekeeping_closes_older_copies_of_the_same_kind():
	rows = [{"name": f"n{d}", "title": "[No calls by noon] 0 calls logged", "created": f"2026-11-{d:02d}"} for d in (8, 9, 21)]
	rows += [{"name": "k1", "title": "[KPI] 🤖 AI · Short term · Close the gap [ai:gap]", "created": "2026-11-01"},
		{"name": "k2", "title": "[KPI] 🤖 AI · Short term · Clear late [ai:late]", "created": "2026-11-02"},
		{"name": "x1", "title": "Call Mr Patil", "created": "2026-11-01"}, {"name": "x2", "title": "Call Mr Patil", "created": "2026-11-02"}]
	assert R.stale_copies(rows) == ["n8", "n9"]  # newest noon alert stays; AI actions and a person's ToDos untouched


# ---- SK 10-Dec live: notices, tasks from a Claude session, the same deal twice ----

STEP0 = "[480-min tracking, Step 0 – SK approved 8-Dec] Put office thumb ID on Employee for: Samir, Rahul"


def test_samir_replies_and_leave_are_one_reading_line_after_real_work():
	items = [{"key": f"task:Issue:I{i}", "title": f'Reply to your request ISS-2026-0000{i} ("Question: x"): Ok', "doctype": "Issue", "name": f"I{i}",
		"minutes": 30, "overdue": True, "due": f"2026-11-0{i}"} for i in (1, 2)]
	items += [{"key": "task:Leave Application:L1", "title": "Your leave 2026-10-31 to 2026-10-31: Approved", "doctype": "Leave Application", "name": "L1",
		"minutes": 30, "overdue": True, "due": "2026-10-31"}, {"key": "task:ToDo:t", "title": STEP0, "doctype": "ToDo", "name": "t", "minutes": 15},
		{"key": "task:ToDo:m", "title": "[Missed punch] 2026-12-09: 12 to check", "doctype": "ToDo", "name": "m", "minutes": 30}]
	plan = R.fill_plan(items)
	assert [p["name"] for p in plan] == ["t", "I2", "m"]  # real work, the notices (newest opens), then alerts
	assert plan[1]["title"].startswith("Replies / notices (3)") and plan[1]["minutes"] == 6


def test_only_a_notice_text_is_a_notice():
	assert R.is_notice("Your request ISS-2026-00001 needs a change (App change).")
	for real in ("Write the reply to your request sheet", "Leave: Samir 2026-12-10 to 2026-12-11. HR approved, please approve.", STEP0):
		assert R.alert_kind(real) is None


def test_claude_session_task_is_real_work_with_text_minutes_else_15():
	assert R.alert_kind(STEP0) is None
	assert R.session_minutes(STEP0 + " Needed for the new 480-minute screen") == 15
	assert R.session_minutes("Check 5 bills (20 min)") == 20 and R.session_minutes("Count rack A. Time: 45 min") == 45
	assert R.session_minutes("Reach 120 min by noon") == 15 and R.session_minutes("x (480 min)") == 15


def test_housekeeping_never_closes_notices_or_given_tasks():
	rows = [{"name": f"{k}{i}", "title": t, "created": f"2026-12-0{i}"} for i in (1, 2) for k, t in
		(("s", STEP0), ("r", "Reply to your request ISS-1: ok"), ("g", "Switch gate Home: records missing"))]
	assert R.stale_copies(rows) == []


def test_rahul_same_deal_is_one_line_with_the_higher_priority():
	hot = {"key": "hot:CRM Deal:D1", "title": "🔥 ABC", "doctype": "CRM Deal", "name": "D1", "minutes": 10, "value": 500000}
	deal = {"key": "deal:CRM Deal:D1", "title": "ABC · Cabin", "doctype": "CRM Deal", "name": "D1", "minutes": 10, "overdue": True, "due": "2026-12-01"}
	assert [p["key"] for p in R.fill_plan([hot, deal])] == ["deal:CRM Deal:D1"]
	assert [p["key"] for p in R.fill_plan([hot, {**deal, "overdue": False, "due": ""}])] == ["hot:CRM Deal:D1"]
	assert [p["key"] for p in R.fill_plan([{**hot, "carried": True}, deal])] == ["hot:CRM Deal:D1"]


def test_task_on_a_record_replaces_its_plain_line_and_two_tasks_both_stay():
	deal = {"key": "deal:CRM Deal:D1", "title": "ABC", "doctype": "CRM Deal", "name": "D1", "minutes": 10, "overdue": True}
	a = {"key": "task:CRM Deal:D1", "title": "⛔ [Quote] fill size", "doctype": "CRM Deal", "name": "D1", "minutes": 30}
	b = {**a, "title": "Send the drawing"}
	assert [p["title"] for p in R.fill_plan([deal, a])] == ["⛔ [Quote] fill size"]
	assert {p["title"] for p in R.fill_plan([deal, a, b])} == {"⛔ [Quote] fill size", "Send the drawing"}


def test_carried_task_takes_todays_minutes():
	old = {"key": "task:Project:P1", "title": "[Pending] assign tasks", "doctype": "Project", "name": "P1", "minutes": 30, "carried": True}
	plan = R.fill_plan([old, {**old, "minutes": 15, "carried": False}])
	assert len(plan) == 1 and plan[0]["minutes"] == 15 and plan[0]["carried"]
