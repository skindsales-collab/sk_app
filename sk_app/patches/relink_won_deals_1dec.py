"""SK 1-Dec Fix 16: four won deals pointed to an empty / missing duplicate customer; they move to the customer with their orders."""


def execute():
	from sk_app.won_deals import relink

	relink()
