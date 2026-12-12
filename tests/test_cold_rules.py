from sk_app import cold_rules as R


def test_marketing_sources_any_spelling():
	assert R.is_marketing_source("Marketingg call") and R.is_marketing_source("marketing CALL") and R.is_marketing_source("TLC Expo")
	assert not R.is_marketing_source("India Mart") and not R.is_marketing_source(None)


def test_cold_lead_never_junk():
	assert R.junk_refused("Lost", "Junk Lead", 0, "Marketing call")
	assert R.junk_refused("Lost", "Junk Lead", 1, "Website")
	assert not R.junk_refused("Lost", "Junk Lead", 0, "India Mart")
	assert not R.junk_refused("Ongoing", "Qualified", 1, "Marketing call")


import datetime as dt


def test_next_call_dates():
	fri, sat = dt.date(2026, 12, 18), dt.date(2026, 12, 19)
	assert R.next_call("Not picked", fri) == sat
	assert R.next_call("Not picked", sat) == dt.date(2026, 12, 21)  # Sunday off
	assert R.next_call("Call later", fri, "2026-12-28") == dt.date(2026, 12, 28)
	assert R.next_call("Call later", fri, "2026-12-01") == sat  # a past date is not taken
	assert R.next_call("Interested", fri) is None and R.next_call("Not interested", fri) is None


def test_parse_batch():
	assert R.parse_batch("Cold call 14-Dec-2026 Pranali") == (dt.date(2026, 12, 14), "Pranali")
	assert R.parse_batch("cold call 7-Dec-2026 swati") == (dt.date(2026, 12, 7), "Swati")
	assert R.parse_batch("Accounts") is None and R.parse_batch(None) is None
	assert R.segment_of_caller("Aditya") == "Non-Cabin" and R.segment_of_caller("swati") == "Cabin" and R.segment_of_caller("Rahul") is None


def test_week_room_and_spread():
	mon = dt.date(2026, 12, 14)
	room = R.week_room({}, mon)
	assert len(room) == 200 and room.count(mon) == 40 and max(room) == dt.date(2026, 12, 18)
	room = R.week_room({mon: 40, mon + dt.timedelta(days=1): 10}, mon)
	assert len(room) == 150 and mon not in room and room.count(mon + dt.timedelta(days=1)) == 30
	days = R.spread(85, mon)
	assert days.count(mon) == 40 and days.count(mon + dt.timedelta(days=2)) == 5
	assert R.spread(3, dt.date(2026, 12, 19)) == [dt.date(2026, 12, 21)] * 3  # Saturday start → Monday


def test_share_turns():
	got = R.share(list("abcde"), {"s": ["d1", "d2"], "p": ["d1", "d2", "d3"]})
	assert [c for c, _ in got["s"]] == ["a", "c"] and [c for c, _ in got["p"]] == ["b", "d", "e"]
	assert R.digits10("+91 55555-01234") == "5555501234" and R.digits10("123") == ""
