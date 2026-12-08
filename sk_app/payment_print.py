"""SK 8-Dec approve (F): a Payment Entry shows no Rs 0 tax or deduction rows, on paper and on the submitted screen.
Only the print copy is changed (rows taken out in memory before printing, never saved); the saved entry, its GL
and every other print rule stay as they are. The Rs 0 tax totals hide by the field setting print_hide_if_no_value
(patch payment_zero_rows_8dec); the desk screen hides the same rows in public/js/sk_payment_zero.js."""


# table -> the amount columns; a row is Rs 0 when all of them are 0
ZERO_TABLES = {"taxes": ("tax_amount", "base_tax_amount", "total"), "deductions": ("amount",)}
ZERO_TOTALS = ("total_taxes_and_charges", "base_total_taxes_and_charges")


def _num(v) -> float:
	try:
		return float(v or 0)
	except (TypeError, ValueError):
		return 0.0


def is_zero_row(row, fields) -> bool:
	return all(not _num(row.get(f) if hasattr(row, "get") else None) for f in fields)


def keep_rows(rows, fields) -> list:
	return [r for r in rows or [] if not is_zero_row(r, fields)]


def before_print(doc, method=None, *args, **kwargs):
	"""hooks doc_events Payment Entry before_print (print view and PDF)."""
	for table, fields in ZERO_TABLES.items():
		rows = doc.get(table) or []
		keep = keep_rows(rows, fields)
		if len(keep) != len(rows):
			setattr(doc, table, keep)  # print copy only


def hide_zero_totals():
	"""Rs 0 tax totals do not print (shown when there is tax)."""
	from frappe.custom.doctype.property_setter.property_setter import make_property_setter

	for field in ZERO_TOTALS:
		make_property_setter("Payment Entry", field, "print_hide_if_no_value", 1, "Check", validate_fields_for_doctype=False)
