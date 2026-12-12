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


# ---------- SK 12-Dec "Approve Rev2": cold calling inside SK App, from Marketing-list Contacts (never CRM Leads) ----------
import datetime as _dt
import re as _re

NOT_PICKED, NOT_INTERESTED, CALL_LATER, INTERESTED = "Not picked", "Not interested", "Call later", "Interested"
RESULTS = (NOT_PICKED, NOT_INTERESTED, CALL_LATER, INTERESTED)
FINAL = (NOT_INTERESTED, INTERESTED)  # never queued again
CABIN, NON_CABIN = "Cabin", "Non-Cabin"
# SK 10-Dec: cabin targets to Swati and Pranali, ALL non-cabin to Aditya (first names of the app logins)
CALLERS = {CABIN: ("Swati", "Pranali"), NON_CABIN: ("Aditya",)}
PER_WEEK, PER_DAY = 200, 40
WORK_DAYS = 5  # Monday to Friday


def _d(x) -> _dt.date:
	return x if isinstance(x, _dt.date) and not isinstance(x, _dt.datetime) else _dt.date.fromisoformat(str(x)[:10])


def next_working_day(day) -> _dt.date:
	d = _d(day) + _dt.timedelta(days=1)
	while d.weekday() == 6:  # Sunday off
		d += _dt.timedelta(days=1)
	return d


def next_call(result: str, today, later=None):
	"""When the contact comes back: Not picked → next working day; Call later → the date asked (else next working
	day); Not interested / Interested → never (None)."""
	if result not in RESULTS:
		raise ValueError("unknown result")
	if result in FINAL:
		return None
	if result == CALL_LATER and later:
		d = _d(later)
		return d if d > _d(today) else next_working_day(today)
	return next_working_day(today)


def monday_of(day) -> _dt.date:
	d = _d(day)
	return d - _dt.timedelta(days=d.weekday())


def week_days(day) -> list:
	m = monday_of(day)
	return [m + _dt.timedelta(days=i) for i in range(WORK_DAYS)]


_MONTHS = {m: i + 1 for i, m in enumerate(("jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"))}


def parse_batch(department) -> tuple | None:
	"""'Cold call 14-Dec-2026 Pranali' (this week's load) → (date, 'Pranali')."""
	m = _re.match(r"\s*cold\s*call\s+(\d{1,2})-([a-z]{3})[a-z]*-(\d{4})\s+(\S+)", str(department or ""), _re.I)
	if not m or m.group(2).lower() not in _MONTHS:
		return None
	return _dt.date(int(m.group(3)), _MONTHS[m.group(2).lower()], int(m.group(1))), m.group(4).strip().title()


def segment_of_caller(first_name) -> str | None:
	for seg, names in CALLERS.items():
		if str(first_name or "").strip().title() in names:
			return seg
	return None


def spread(n: int, start, already: dict | None = None, per_day: int = PER_DAY) -> list:
	"""Dates for n calls, filling each working day from `start` up to per_day (already: {date: calls there})."""
	already = {_d(k): v for k, v in (already or {}).items()}
	d = _d(start)
	while d.weekday() >= WORK_DAYS:
		d += _dt.timedelta(days=1)
	out = []
	while len(out) < n:
		free = per_day - already.get(d, 0)
		take = max(0, min(free, n - len(out)))
		out += [d] * take
		already[d] = already.get(d, 0) + take
		d += _dt.timedelta(days=1)
		while d.weekday() >= WORK_DAYS:
			d += _dt.timedelta(days=1)
	return out


def week_room(already: dict, monday) -> list:
	"""The free slots of this Monday-Friday week for one caller (max PER_WEEK, PER_DAY a day)."""
	days = week_days(monday)
	used = {d: already.get(d, 0) for d in days}
	room = max(0, PER_WEEK - sum(used.values()))
	out = []
	for d in days:
		take = max(0, min(PER_DAY - used[d], room - len(out)))
		out += [d] * take
	return out


def share(pool: list, rooms: dict) -> dict:
	"""Contacts of one segment dealt out in turn to its callers, each up to their free slots. {user: [(contact, date)]}."""
	out = {u: [] for u in rooms}
	left = {u: list(slots) for u, slots in rooms.items()}
	i = 0
	users = [u for u in rooms if left[u]]
	for c in pool:
		users = [u for u in users if left[u]]
		if not users:
			break
		u = users[i % len(users)]
		out[u].append((c, left[u].pop(0)))
		i += 1
	return out


def digits10(v) -> str:
	d = "".join(ch for ch in str(v or "") if ch.isdigit())
	return d[-10:] if len(d) >= 10 else ""
