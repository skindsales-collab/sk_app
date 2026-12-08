"""SK 8-Dec (F): Rs 0 tax / deduction rows never print on a Payment Entry; rows with money stay."""
from sk_app.payment_print import ZERO_TABLES, keep_rows, before_print


class Doc(dict):
	def get(self, k, d=None):
		return getattr(self, k, None) if hasattr(self, k) else super().get(k, d)


def test_zero_tax_rows_dropped():
	rows = [{"tax_amount": 0, "base_tax_amount": 0, "total": 0}, {"tax_amount": 180, "base_tax_amount": 180, "total": 1180}]
	assert keep_rows(rows, ZERO_TABLES["taxes"]) == [rows[1]]


def test_zero_deduction_rows_dropped_negative_kept():
	rows = [{"amount": 0}, {"amount": -12.5}, {"amount": None}]
	assert keep_rows(rows, ZERO_TABLES["deductions"]) == [rows[1]]


def test_before_print_changes_only_zero_rows():
	d = Doc()
	d.taxes = [{"tax_amount": 0}, {"tax_amount": 5}]
	d.deductions = [{"amount": 10}]
	keep = d.deductions
	before_print(d)
	assert d.taxes == [{"tax_amount": 5}] and d.deductions is keep
