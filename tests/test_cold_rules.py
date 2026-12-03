from sk_app import cold_rules as R


def test_marketing_sources_any_spelling():
	assert R.is_marketing_source("Marketingg call") and R.is_marketing_source("marketing CALL") and R.is_marketing_source("TLC Expo")
	assert not R.is_marketing_source("India Mart") and not R.is_marketing_source(None)


def test_cold_lead_never_junk():
	assert R.junk_refused("Lost", "Junk Lead", 0, "Marketing call")
	assert R.junk_refused("Lost", "Junk Lead", 1, "Website")
	assert not R.junk_refused("Lost", "Junk Lead", 0, "India Mart")
	assert not R.junk_refused("Ongoing", "Qualified", 1, "Marketing call")
