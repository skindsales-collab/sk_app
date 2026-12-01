from sk_app.won_rules import norm as _norm


def test_company_names_match():
	assert _norm("Rainbow Developers & Promoter LLP") == _norm("Rainbow Developers and Promoter Llp")
	assert _norm("Indeva Ergomatic India Pvt. Ltd.") == _norm("Indeva Ergomatic India Private Limited")
	assert _norm("Godrej Elaris") != _norm("Godrej Properties Limited")
