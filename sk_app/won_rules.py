"""SK 1-Dec Fix 16: pure rules for matching a won deal to its Sales Order (tested without a site)."""

import re


def norm(name) -> str:
	"""Company name for matching: lower case, '&' = 'and', no dots / commas / extra spaces, 'pvt ltd' = 'private limited'."""
	n = str(name or "").lower().replace("&", " and ")
	n = re.sub(r"[.,()]", " ", n)
	n = re.sub(r"\bpvt\b", "private", n)
	n = re.sub(r"\bltd\b", "limited", n)
	return " ".join(n.split())


