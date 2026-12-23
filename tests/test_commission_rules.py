from sk_app import commission_rules as R


def test_sheet3_godrej_kharadi():
	# SK's sheet 3 row: sale 14,80,000, cost 10,40,270, transport 94,000, overhead 18.4%, min 5%, claim = approved 1,18,500
	p = R.profit(1480000, 1040270, 118500, 18.4, 94000)
	assert p["overhead"] == 272320 and p["net"] == -45090
	assert R.max_commission(1480000, 1040270, 18.4, 5, 94000) == -590
	assert R.claim_result(118500, 118500, -590, 0, 118500) == R.RED_OVER_MAX


def test_sheet3_mundhwa_328_hold_order():
	mx = R.max_commission(400000, 325000, 18.4, 5, 30000)
	assert mx == -48600
	assert R.due_now(32500, 0, 0) == 0
	# over max comes before HOLD in SK's order
	assert R.claim_result(32500, 32500, mx, 0, 0) == R.RED_OVER_MAX
	# a healthy order where the customer has not paid: HOLD
	assert R.claim_result(10000, 20000, 50000, 0, 0) == R.HOLD


def test_order_of_results():
	assert R.claim_result(25000, 20000, 50000, 0, 25000) == R.RED_OVER_APPROVED
	assert R.claim_result(10000, 20000, 50000, 15000, 20000) == R.RED_OVER_APPROVED  # paid + claim over approved
	assert R.claim_result(10000, 20000, 50000, 0, 10000) == R.OK


def test_amount_tds_due():
	assert R.commission_amount("Percent", 5, 200000) == 10000
	assert R.commission_amount("Fixed", 7500, 200000) == 7500
	assert R.tds(10000, 2) == 200
	assert R.due_now(20000, 50, 4000) == 6000
	assert R.due_now(20000, 150, 0) == 20000


def test_red_below_minimum():
	assert R.is_red(100000, 70000, 10000, 18.4, 5)
	assert not R.is_red(100000, 50000, 5000, 18.4, 5)


def test_gate_missing():
	assert R.missing({"any": "No"}) == []
	keys = [k for k, _ in R.missing({"any": "Yes", "basis": "Fixed", "value": 0})]
	assert keys == ["agent", "value", "condition", "proof"]
	assert R.missing({"any": "Yes", "agent": "A", "basis": "Percent", "value": 2, "condition": "after payment", "proof": "/f.jpg"}) == []
