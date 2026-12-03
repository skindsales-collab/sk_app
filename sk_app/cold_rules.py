"""SK 1-Dec Fix 18: cold-calling / marketing leads are call-list data, never 'Junk'. Pure rules (tested without a site)."""

# lead sources that are marketing / call-list data (any spelling: compared without case, spaces or punctuation)
MARKETING_SOURCES = ("Marketing call", "Marketingg call", "TLC Expo", "Cold Calling", "Physical Marketing", "What's App Marketing",
	"Mail Marketing", "Mass Mailing")
_KEYS = {"".join(ch for ch in s.lower() if ch.isalnum()) for s in MARKETING_SOURCES}

NO_JUNK = ("A cold-calling / marketing lead is never set to Junk. Tap 'Interested → My Leads' if the customer wants something, "
	"or 'Not a lead → Marketing list' to keep the contact for greetings and offers.")

# duplicate masters to merge (old name -> kept name)
SOURCE_MERGE = {"India Mart": "Indiamart", "Marketingg call": "Marketing call"}  # names are case-blind in the database: Indiamart = IndiaMART
STATUS_MERGE = {"Junk": "Junk Lead"}


def key(source) -> str:
	return "".join(ch for ch in str(source or "").lower() if ch.isalnum())


def is_marketing_source(source) -> bool:
	return key(source) in _KEYS


def is_cold(sk_cold, source) -> bool:
	return bool(int(sk_cold or 0)) or is_marketing_source(source)


def junk_refused(new_status_type: str | None, new_status: str | None, sk_cold, source) -> bool:
	"""True when a cold / marketing lead is being set to a Junk / Lost lead status."""
	junk = (new_status_type in ("Junk", "Lost")) or "junk" in str(new_status or "").lower()
	return junk and is_cold(sk_cold, source)
