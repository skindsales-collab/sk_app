import sys
import types

_frappe = sys.modules.setdefault("frappe", types.ModuleType("frappe"))
if not hasattr(_frappe, "whitelist"):
	_frappe.whitelist = lambda *args, **kwargs: (lambda fn: fn)

from sk_app.functions import FUNCTIONS, home_for  # noqa: E402
from sk_app.setup import SALES_PILOT  # noqa: E402

KPI_CODES = {"orders_value", "digital_orders_value", "cabins_qty", "leads_worked", "first_response_pct",
	"quotes_sent", "digital_leads", "lead_data_quality_pct", "dsi_count", "manual"}


def test_weights_add_to_100():
	for person in SALES_PILOT:
		assert sum(t[5] for t in person["targets"]) == 100, person["full_name"]


def test_confirmed_revenue_targets():
	revenue = {p["full_name"]: p["targets"][0][3] for p in SALES_PILOT if p["targets"][0][6] == "Confirmed by CEO"}
	assert revenue == {"Rishikesh Mhase": 4500000, "Rahul Raju Jalnil": 1250000,
		"Swati  Mashakhetri": 1500000, "Pranali Mane": 1000000, "Aditya": 1670000}


def test_kpi_codes_known_and_dsi_for_everyone():
	for person in SALES_PILOT:
		codes = [t[2] for t in person["targets"]]
		assert set(codes) <= KPI_CODES
		assert "dsi_count" in codes


def test_every_function_has_common_screens():
	for name, spec in FUNCTIONS.items():
		if spec.get("view_only"):  # SK 8-Dec: the Director review login only reads; it has no My Day / KPI / DSI work
			continue
		assert {"my_day", "my_kpi", "dsi", "problem"} <= set(spec["tiles"]), name
	assert home_for("Unknown")["tiles"]


def test_view_only_home_has_no_work_or_money_tiles():
	from sk_app.functions import sections_for

	spec = FUNCTIONS["Sales Review"]
	assert spec["view_only"] and spec["erpnext_roles"] == ["SK Sales Reviewer"]
	money_or_work = {"new_lead", "my_day", "dsi", "day_report", "calls", "whatsapp", "mail", "to_collect", "to_pay", "invoices",
		"dash_finance", "dash_overview", "dash_hr", "dash_purchase", "dash_store", "leave_expense", "requisition"}
	assert not money_or_work & set(home_for("Sales Review")["tiles"])
	s = sections_for(["Sales Review"])
	assert s["view_only"] and not s["main_contact"] and not s["main_shared"] and not s["main_common"]
	assert s["sections"][0]["main"] == ["sales_review", "dash_sales", "dash_marketing", "team_leads"]  # SK 8-Dec: funnel first
