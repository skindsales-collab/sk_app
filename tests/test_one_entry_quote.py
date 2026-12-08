"""SK 8-Dec one-entry quote: a corrected amount under the cabin's cost always waits for SK."""
from sk_app.quote_learning_rules import below_cost_reason, price_too_big


def test_below_cost_waits_for_sk():
	assert below_cost_reason(30000, 37289.93)
	assert "waits for SK" in below_cost_reason(30000, 37289.93)


def test_at_or_above_cost_is_not_held_by_this_rule():
	assert below_cost_reason(37289.93, 37289.93) is None
	assert below_cost_reason(80000, 37289.93) is None
	assert below_cost_reason(0, 37289.93) is None and below_cost_reason(30000, 0) is None


def test_phone_number_as_price_refused():
	assert price_too_big(9876543210, 62000)
	assert price_too_big(60000000, 0)
	assert not price_too_big(110000, 156500) and not price_too_big(180000, 62000)
