// SK 8-Dec approve (F): a submitted Payment Entry shows no Rs 0 tax / deduction rows (a draft keeps every row, so
// rows can still be added). Screen only; the saved entry is not changed. Print: sk_app.payment_print.before_print.
(function () {
	const TABLES = { taxes: ["tax_amount", "base_tax_amount", "total"], deductions: ["amount"] };
	const TOTALS = ["total_taxes_and_charges", "base_total_taxes_and_charges"];
	const zero = (row, fields) => fields.every((f) => !flt(row[f]));
	frappe.ui.form.on("Payment Entry", {
		refresh(frm) {
			if (frm.doc.docstatus === 0) return;
			Object.entries(TABLES).forEach(([table, fields]) => {
				const field = frm.fields_dict[table];
				if (!field || !field.grid) return;
				const rows = frm.doc[table] || [];
				const left = rows.filter((r) => !zero(r, fields));
				frm.toggle_display(table, left.length > 0);
				(field.grid.grid_rows || []).forEach((gr) => $(gr.wrapper).toggle(!zero(gr.doc, fields)));
			});
			TOTALS.forEach((f) => frm.fields_dict[f] && frm.toggle_display(f, !!flt(frm.doc[f])));
		},
	});
})();
