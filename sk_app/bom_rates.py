"""SK 8-Dec ("rate update done in BOM is not happening"): a cabin BOM keeps the rates typed in it.

ERPNext re-reads every stock item's rate from its valuation on each save and on Update Cost, so a rate Design typed was
lost. For a cabin BOM (item code CAB-..., or a cabin / toilet item group) a row with a typed rate keeps it; a row with no
rate still takes the valuation rate. Totals are made from the kept rates, so the BOM cost = the cost Design priced."""

from frappe.utils import flt

from erpnext.manufacturing.doctype.bom.bom import BOM

CABIN_WORDS = ("cabin", "toilet")


def is_cabin_bom(item_code: str | None, item_group: str | None) -> bool:
	code, group = (item_code or "").upper(), (item_group or "").lower()
	return code.startswith("CAB-") or any(w in group for w in CABIN_WORDS)


def kept_rate(typed, fetched) -> float:
	"""The typed rate when there is one, else the fetched (valuation) rate."""
	return flt(typed) if flt(typed) > 0 else flt(fetched)


class SKBOM(BOM):
	def calculate_rm_cost(self, save=False):
		import frappe

		group = frappe.db.get_value("Item", self.item, "item_group") if self.item else None
		if not is_cabin_bom(self.item, group):
			return super().calculate_rm_cost(save=save)
		typed = [flt(d.rate) for d in self.get("items")]
		super().calculate_rm_cost(save=False)
		total = base_total = 0.0
		for d, rate in zip(self.get("items"), typed):
			new = kept_rate(rate, d.rate)
			changed = new != flt(d.rate) or save
			d.rate = new
			d.base_rate = flt(d.rate) * flt(self.conversion_rate)
			d.amount = flt(flt(d.rate, d.precision("rate")) * flt(d.qty, d.precision("qty")), d.precision("amount"))
			d.base_amount = d.amount * flt(self.conversion_rate)
			total += d.amount
			base_total += d.base_amount
			if save and changed and not d.is_new():
				d.db_update()
		self.raw_material_cost = total
		self.base_raw_material_cost = base_total
