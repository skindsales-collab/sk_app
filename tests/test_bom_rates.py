"""SK 8-Dec: a cabin BOM keeps typed rates; a row without a rate takes the valuation rate."""
import pytest

bom_rates = pytest.importorskip("sk_app.bom_rates")


def test_cabin_bom_rule():
	assert bom_rates.is_cabin_bom("CAB-60-6x4", "Office Cabin")
	assert bom_rates.is_cabin_bom("PROD-1", "FRP Toilet / Portable Toilet")
	assert not bom_rates.is_cabin_bom("BALLSCREW-1", "Ballscrew")


def test_typed_rate_kept_else_valuation():
	assert bom_rates.kept_rate(450, 380) == 450
	assert bom_rates.kept_rate(0, 380) == 380
	assert bom_rates.kept_rate(None, 380) == 380
