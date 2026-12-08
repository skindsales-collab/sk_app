"""Sales review screen (SK 8-Dec: "this funnel live data need to add in rakesh screen & other each relevant place in app",
"add more suitable data to rakesh screen as he is sales director"). ONE function, review(), serves:
- SK / Management and Rakesh (Director, view only): the whole company;
- Rushi: his team (himself and the people whose manager he is);
- each salesperson, and Aditya (Non-Cabin), their own.
Live CRM + ERPNext data each time (kept 5 minutes), amounts before GST, counted from 1-Oct-2026, Cabin / Non-Cabin / All.
Read only: nothing here writes. The rules are in sales_review_rules.py (unit tested)."""

import frappe
from frappe import _
from frappe.utils import add_days, add_months, date_diff, flt, get_first_day, get_last_day, getdate

from sk_app import sales_review_rules as R
from sk_app import segments

OPEN_QUOTE = ("Open", "Replied")
JUNK = "Junk Lead"
SALES_HOMES = ("Sales", "Machine Shifting")


def _is_boss(user: str) -> bool:
	from sk_app.core.view_only import is_view_only
	from sk_app.logins import profile_functions

	return user == "Administrator" or "Management" in profile_functions(user) or is_view_only(user)


def scope_of(user: str) -> dict:
	"""{"kind": all | team | own, "users": None (= everyone) or [users], "segment": default chip}."""
	seg = "Non-Cabin" if user != "Administrator" and segments.user_main(user) == segments.NON_CABIN else ""
	if _is_boss(user):
		return {"kind": "all", "users": None, "segment": ""}
	team = frappe.get_all("SK App User", filters={"manager": user, "enabled": 1}, pluck="user")
	if team:
		return {"kind": "team", "users": [user, *team], "segment": seg}
	return {"kind": "own", "users": [user], "segment": seg}


_names = {}


def _name(user) -> str:
	if not user:
		return ""
	if user not in _names:
		_names[user] = frappe.db.get_value("SK App User", {"user": user}, "full_name") or frappe.utils.get_fullname(user)
	return (_names[user] or user).strip()


def _row(owner, title, meta="", value=None, doctype=None, name=None, c=None) -> dict:
	return {"owner": _name(owner) if owner and "@" in str(owner) or owner == "Administrator" else (owner or ""),
		"title": str(title or name or ""), "meta": meta, "value": value, "doctype": doctype, "name": name, "c": c}


# ---------- reading ERPNext / CRM ----------

def _crm_seg(segment):
	return {"sk_main_segment": segment} if segment in segments.TREE else {}


def _erp_seg(segment):
	return {"customer_group": ["in", segments.groups_of(segment)]} if segment in segments.TREE else {}


def _not_cold() -> dict:
	from sk_app.cold_calls import not_cold

	return not_cold()


def _leads(since, users, segment, until=None):
	f = {"creation": [">=", f"{since} 00:00:00"], **_crm_seg(segment), **_not_cold()}
	if until:
		f["creation"] = ["between", [f"{since} 00:00:00", f"{until} 23:59:59"]]
	if users is not None:
		f["lead_owner"] = ["in", users or [""]]
	return frappe.get_all("CRM Lead", filters=f, fields=["name", "first_name", "organization", "source", "status", "lead_owner",
		"creation", "first_responded_on", "sk_main_segment"], order_by="creation desc", limit=0)


def _deals(users, segment, filters=None):
	f = {**_crm_seg(segment), **(filters or {})}
	if users is not None:
		f["deal_owner"] = ["in", users or [""]]
	return frappe.get_all("CRM Deal", filters=f, fields=["name", "organization", "deal_value", "status", "deal_owner", "lead",
		"sk_main_segment", "lost_reason", "modified", "creation", "sk_customer"], order_by="creation desc", limit=0)


def _quotes(segment, since=None):
	f = {"docstatus": ["<", 2], **_erp_seg(segment)}
	if since:
		f["transaction_date"] = [">=", since]
	return frappe.get_all("Quotation", filters=f, fields=["name", "crm_deal", "party_name", "customer_name", "base_net_total",
		"transaction_date", "status", "owner", "docstatus"], order_by="transaction_date asc, creation asc", limit=0)


def _orders(segment, since, until=None):
	f = {"docstatus": ["<", 2], **_erp_seg(segment), "transaction_date": ["between", [since, until or getdate()]]}
	return frappe.get_all("Sales Order", filters=f, fields=["name", "customer", "customer_name", "base_net_total", "transaction_date",
		"owner", "customer_group", "docstatus"], order_by="transaction_date desc", limit=0)


def _sales_people() -> list:
	users = frappe.get_all("SK App User", filters={"enabled": 1, "home": ["in", SALES_HOMES], "workstation": ["in", ["", None]]},
		pluck="user") if frappe.db.has_column("SK App User", "workstation") else \
		frappe.get_all("SK App User", filters={"enabled": 1, "home": ["in", SALES_HOMES]}, pluck="user")
	return [u for u in users if u != "Administrator"]


def _sales_head() -> str | None:
	"""The person most salespeople report to (Rushi today), named on the team-wide suggestion."""
	heads = {}
	for m in frappe.get_all("SK App User", filters={"enabled": 1, "user": ["in", _sales_people() or [""]]}, pluck="manager"):
		if m and m in _sales_people():
			heads[m] = heads.get(m, 0) + 1
	return max(heads, key=heads.get) if heads else None


def _so_owner_map(since, until=None) -> dict:
	"""Sales Order → salesperson (Sales Team, else its creator), the same credit as My Score (kpi.user_sales_orders).
	Used only to say WHO; whether an order counts (submitted only) is decided in _build."""
	from sk_app.kpi import user_sales_orders

	out = {}
	for u in _sales_people():
		for so in user_sales_orders(u, since, until or getdate()):
			out.setdefault(so, u)
	return out


# ---------- the screen ----------

def review(user: str, segment=None) -> dict:
	sc = scope_of(user)
	segment = segment if segment in segments.TREE else (sc["segment"] if segment is None else "")
	key = f"sk_sales_review:{user}:{segment}"
	got = frappe.cache.get_value(key)
	if got:
		return got
	out = _build(sc, segment)
	out.update({"scope": sc["kind"], "segment": segment, "who": _name(user)})
	frappe.cache.set_value(key, out, expires_in_sec=300)
	return out


def _build(sc: dict, segment: str) -> dict:
	today = getdate()
	start = R.START
	fy_start = getdate(f"{today.year if today.month >= 4 else today.year - 1}-04-01")
	users = sc["users"]
	far = min(start, fy_start, add_months(get_first_day(today), -24))

	# orders: credited to a salesperson as in My Score; for one person / a team only their own orders count
	so_owner = _so_owner_map(far)
	got = _orders(segment, far)
	for o in got:
		o.by = so_owner.get(o.name) or o.owner
	# SK rule (draft = not done; Won = submitted Sales Order, by its date): every won / order figure counts submitted
	# orders only; a draft order is shown apart as "Draft SO, not yet Won"
	all_orders = [o for o in got if o.docstatus == 1]
	orders = [o for o in all_orders if users is None or o.by in users]
	draft_so = [o for o in got if o.docstatus == 0 and (users is None or o.by in users) and getdate(o.transaction_date) >= start]
	since_oct = [o for o in orders if getdate(o.transaction_date) >= start]

	leads = _leads(start, users, segment)
	genuine = [ld for ld in leads if ld.status != JUNK]
	deals_oct = _deals(users, segment, {"creation": [">=", f"{start} 00:00:00"]})
	deal_owner = {d.name: d.deal_owner for d in _deals(None, "")}
	quotes_all = _quotes(segment)
	for q in quotes_all:
		q.by = deal_owner.get(q.crm_deal) or q.owner
	quotes_all = [q for q in quotes_all if users is None or q.by in users]

	# quotations made since Oct: one per deal (or customer when no deal), the latest sent value; drafts shown apart
	fam = {}
	for q in quotes_all:
		if getdate(q.transaction_date) < start:
			continue
		f = fam.setdefault(q.crm_deal or q.party_name or q.name, {"sent": None, "draft": None})
		f["sent" if q.docstatus == 1 else "draft"] = q
	sent_f = [f["sent"] for f in fam.values() if f["sent"]]
	draft_f = [f["draft"] for f in fam.values() if not f["sent"] and f["draft"]]
	stages = R.funnel([
		{"key": "leads", "count": len(leads), "value": None},
		{"key": "genuine", "count": len(genuine), "value": None},
		{"key": "deals", "count": len(deals_oct), "value": sum(flt(d.deal_value) for d in deals_oct)},
		{"key": "quotes", "count": len(sent_f), "value": sum(flt(q.base_net_total) for q in sent_f)},
		{"key": "orders", "count": len(since_oct), "value": sum(flt(o.base_net_total) for o in since_oct)},
	])
	fy_leads = _leads(fy_start, users, segment)
	fy_genuine = len([ld for ld in fy_leads if ld.status != JUNK])
	fy_orders = [o for o in orders if getdate(o.transaction_date) >= fy_start]
	so_value = sum(flt(o.base_net_total) for o in since_oct)
	funnel = {"key": "funnel", "kind": "funnel", "stages": stages,
		"draft": {"count": len(draft_f), "value": sum(flt(q.base_net_total) for q in draft_f)},
		"lead_to_order": R.pct(len(since_oct), len(genuine)), "lead_to_order_fy": R.pct(len(fy_orders), fy_genuine),
		"avg_order": so_value / len(since_oct) if since_oct else 0,
		"draft_so": {"count": len(draft_so), "value": sum(flt(o.base_net_total) for o in draft_so)},
		"rows": {"leads": [_lead_row(ld) for ld in leads], "genuine": [_lead_row(ld) for ld in genuine],
			"deals": [_deal_row(d) for d in deals_oct],
			"quotes": [_quote_row(q) for q in sent_f] + [_quote_row(q, draft=True) for q in draft_f],
			"orders": [_order_row(o) for o in since_oct], "draft_so": [_order_row(o, draft=True) for o in draft_so]}}

	# expected orders, next 3 months
	lost_oct = _deals(users, segment, {"status": "Lost", "modified": [">=", f"{start} 00:00:00"]})
	win = R.win_rate(len(since_oct), len(lost_oct))
	quoted_deals = {q.crm_deal for q in quotes_all if q.crm_deal and q.docstatus == 1}
	reach = len([d for d in deals_oct if d.name in quoted_deals]) / len(deals_oct) if deals_oct else 0.0
	open_statuses = frappe.get_all("CRM Deal Status", filters={"type": ["not in", ["Won", "Lost"]]}, pluck="name")
	open_deals = _deals(users, segment, {"status": ["in", open_statuses or [""]]})
	last_quote = {}
	for q in quotes_all:
		if q.crm_deal and q.docstatus == 1:
			last_quote[q.crm_deal] = q  # ascending by date: the last one wins
	exp_in = []
	for d in open_deals:
		q = last_quote.get(d.name)
		exp_in.append({"name": d.name, "title": d.organization or d.name, "owner": d.deal_owner, "segment": d.sk_main_segment,
			"value": flt(d.deal_value) or (flt(q.base_net_total) if q else 0), "quote_date": getdate(q.transaction_date) if q else None})
	exp = R.expected(exp_in, win, reach, today)
	normal_from = add_months(get_first_day(today), -3)
	normal = sum(flt(o.base_net_total) for o in orders if normal_from <= getdate(o.transaction_date) < get_first_day(today)) / 3
	month_names = [f"{add_months(today, n):%b}" for n in range(3)]
	expected = {"key": "expected", "kind": "expected", "months": exp["months"], "month_names": month_names, "total": exp["total"],
		"normal": normal, "thin": R.thin(exp["months"], normal), "win": round(win * 100), "reach": round(reach * 100),
		"no_value": exp["no_value"], "by_segment": exp["by_segment"],
		"rows": [_row(r["owner"], r["title"], f"{month_names[r['month']]} · {'quoted ' + str(r['quote_date']) if r['quote_date'] else 'not quoted yet'}"
			f" · deal ₹{r['value'] / 1e5:.1f} L", r["expected"], "CRM Deal", r["name"]) for r in exp["rows"]]
			+ [_row(d.deal_owner, d.organization or d.name, "no value yet", None, "CRM Deal", d.name, "amber")
				for d in open_deals if not (flt(d.deal_value) or last_quote.get(d.name))]}

	tiles = [funnel, expected]
	# 3 leads per day, last 30 days, with the 7-day average
	l30 = _leads(add_days(today, -29), users, segment)
	days = [str(add_days(today, -n)) for n in range(29, -1, -1)]
	per = {d: 0 for d in days}
	for ld in l30:
		k = str(ld.creation)[:10]
		if k in per:
			per[k] += 1
	counts = [per[d] for d in days]
	tiles.append({"key": "per_day", "kind": "trend", "labels": [d[8:] for d in days], "series": [
		{"name": "leads", "values": counts, "c": "blue"}, {"name": "7-day avg", "values": R.avg_per_day(counts), "c": "orange"}],
		"value": sum(counts), "rows": [_lead_row(ld) for ld in l30]})
	# 4 leads this month by source
	month_leads = [ld for ld in leads if getdate(ld.creation) >= get_first_day(today)] if get_first_day(today) >= start else \
		_leads(get_first_day(today), users, segment)
	tiles.append(_pie("sources_month", month_leads, lambda ld: ld.source or "Not set", _lead_row))
	# 5 leads by salesperson and by status (since Oct)
	tiles.append(_by_owner_status(leads))
	# 6 where leads come from, all time: leads, deals and linked order value per source
	tiles.append(_sources_all(users, segment, all_orders))
	# 7 lead status split (one stage per lead)
	tiles.append(_pie("status", leads, lambda ld: ld.status or "New", _lead_row))
	# 8 deal loss
	tiles.append(_loss(lost_oct))
	# 9 team scorecard
	tiles.append(_scorecard(sc, segment, orders, start, today))
	# 10 open quotes waiting
	waiting = _waiting(quotes_all, today)
	tiles.append(waiting)
	# 11 top customers + silent A-customers
	cust = _customers(orders, fy_start, today)
	tiles.append(cust)
	# 12 suggestions for the day, owner first
	not_called = {}
	for ld in leads:
		if not ld.first_responded_on and ld.status not in (JUNK, "Deal Loss", "Deal Won") and date_diff(today, getdate(ld.creation)) >= 1:
			not_called[ld.lead_owner] = not_called.get(ld.lead_owner, 0) + 1
	wait15 = {}
	for r in waiting["raw"]:
		if r["days"] > 15:
			w = wait15.setdefault(r["by"], [0, 0.0])
			w[0] += 1
			w[1] += r["value"]
	no_val = {}
	for d in open_deals:
		if not (flt(d.deal_value) or last_quote.get(d.name)):
			no_val[d.deal_owner] = no_val.get(d.deal_owner, 0) + 1
	sug = R.suggestions({
		"not_called": [(_name(u), n) for u, n in not_called.items() if u],
		"waiting": [(_name(u), n, v) for u, (n, v) in wait15.items()],
		"behind": [(r["owner"], r["pct"]) for r in tiles[8]["people"] if r["target"] and r["pct"] < 60 and date_diff(today, get_first_day(today)) >= 10],
		"silent": [(r["owner"], r["title"]) for r in cust["silent"]],
		"no_value": [(_name(u), n) for u, n in no_val.items() if u],
		"thin": bool(exp["months"][1:] and expected["thin"][1]), "thin_owner": _name(_sales_head()) if sc["kind"] == "all" else None,
	})
	tiles.append({"key": "suggest", "kind": "suggest", "items": sug, "rows": []})
	waiting.pop("raw", None)
	return {"tiles": tiles, "start": str(start), "fy_start": str(fy_start), "today": str(today)}


def _lead_row(ld):
	return _row(ld.lead_owner, ld.organization or ld.first_name or ld.name, f"{ld.source or ''} · {ld.status} · {str(ld.creation)[:10]}",
		None, "CRM Lead", ld.name, None if ld.first_responded_on or ld.status == JUNK else "red")


def _deal_row(d):
	return _row(d.deal_owner, d.organization or d.name, f"{d.status} · {d.sk_main_segment or ''} · {str(d.creation)[:10]}",
		flt(d.deal_value) or None, "CRM Deal", d.name)


def _quote_row(q, draft=False):
	return _row(q.by, q.customer_name or q.party_name, f"{q.name} · {q.transaction_date}" + (" · draft, not sent" if draft else f" · {q.status}"),
		flt(q.base_net_total), "Quotation", q.name, "amber" if draft else None)


def _order_row(o, draft=False):
	return _row(o.by, o.customer_name or o.customer, f"{o.name} · {o.transaction_date}" + (" · draft, not yet Won" if draft else ""),
		flt(o.base_net_total), "Sales Order", o.name, "amber" if draft else None)


def _pie(key, items, part, row) -> dict:
	parts = {}
	for it in items:
		parts.setdefault(part(it), []).append(it)
	slices = sorted(([k, len(v)] for k, v in parts.items()), key=lambda x: -x[1])
	return {"key": key, "kind": "pie", "slices": slices, "value": len(items),
		"rows": [row(it) for k, _n in slices for it in parts[k]]}


def _by_owner_status(leads) -> dict:
	people = {}
	for ld in leads:
		p = people.setdefault(ld.lead_owner or "", {})
		p[ld.status] = p.get(ld.status, 0) + 1
	rows = []
	for u, st in sorted(people.items(), key=lambda x: -sum(x[1].values())):
		rows.append(_row(u or "Not assigned", f"{sum(st.values())} leads", " · ".join(f"{k} {v}" for k, v in sorted(st.items(), key=lambda x: -x[1])),
			sum(st.values()), "User", u))
	return {"key": "by_owner", "kind": "pie", "slices": [[r["owner"], r["value"]] for r in rows], "value": len(leads), "rows": rows,
		"leads_by_owner": {r["owner"]: [_lead_row(ld) for ld in leads if _name(ld.lead_owner) == r["owner"]] for r in rows}}


def _sources_all(users, segment, all_orders) -> dict:
	leads = frappe.get_all("CRM Lead", filters={**_crm_seg(segment), **_not_cold(), **({"lead_owner": ["in", users or [""]]} if users is not None else {})},
		fields=["name", "source"], limit=0)
	src = {ld.name: ld.source or "Not set" for ld in leads}
	deals = _deals(users, segment, {"lead": ["in", list(src) or [""]]})
	out = {}
	for s in src.values():
		out.setdefault(s, [0, 0, 0.0])[0] += 1
	cust_src = {}
	for d in sorted(deals, key=lambda x: x.creation):
		out[src[d.lead]][1] += 1
		if d.sk_customer:
			cust_src.setdefault(d.sk_customer, src[d.lead])
	for o in all_orders:
		if o.customer in cust_src and (users is None or o.by in users):
			out[cust_src[o.customer]][2] += flt(o.base_net_total)
	rows = [_row("", s, f"{v[0]} leads · {v[1]} deals", v[2], None, None) for s, v in sorted(out.items(), key=lambda x: (-x[1][2], -x[1][0]))]
	return {"key": "sources_all", "kind": "pie", "slices": [[r["title"], out[r["title"]][0]] for r in rows], "value": len(leads), "rows": rows,
		"money": [[r["title"], r["value"]] for r in rows if r["value"]]}


def _loss(lost) -> dict:
	by = {"reason": {}, "owner": {}, "segment": {}}
	for d in lost:
		for k, v in (("reason", d.lost_reason or "No reason given"), ("owner", _name(d.deal_owner)), ("segment", d.sk_main_segment or "Not set")):
			x = by[k].setdefault(v, [0, 0.0])
			x[0] += 1
			x[1] += flt(d.deal_value)
	return {"key": "loss", "kind": "loss", "value": len(lost), "lost_value": sum(flt(d.deal_value) for d in lost),
		"by": {k: sorted(([n, c, v] for n, (c, v) in m.items()), key=lambda x: -x[1]) for k, m in by.items()},
		"slices": sorted(([n, c] for n, (c, _v) in by["reason"].items()), key=lambda x: -x[1]),
		"rows": [_row(d.deal_owner, d.organization or d.name, f"{d.lost_reason or 'No reason given'} · {d.sk_main_segment or ''}",
			flt(d.deal_value) or None, "CRM Deal", d.name, "red") for d in lost]}


def _scorecard(sc, segment, orders, start, today) -> dict:
	from sk_app.dashboards import _targets

	kpi = _targets()
	people = sc["users"] if sc["users"] is not None else _sales_people()
	m0 = get_first_day(today)
	rows = []
	for u in people:
		target = R.target_of(_name(u), kpi.get(u))
		mine = [o for o in orders if o.by == u]
		month = sum(flt(o.base_net_total) for o in mine if getdate(o.transaction_date) >= m0)
		won = len([o for o in mine if getdate(o.transaction_date) >= start])
		lost = frappe.db.count("CRM Deal", {"deal_owner": u, "status": "Lost", "modified": [">=", f"{start} 00:00:00"], **_crm_seg(segment)})
		p = R.pct(month, target) or 0
		if not target and not mine:
			continue  # a job doer in the team (no target, no orders) is not on the sales scorecard
		rows.append({"owner": _name(u), "user": u, "target": target, "month": month, "pct": p, "win": R.pct(won, won + lost),
			"won": won, "lost": lost})
	rows.sort(key=lambda r: -r["target"])
	return {"key": "team", "kind": "scorecard", "people": rows, "value": sum(r["month"] for r in rows),
		"rows": [_row(r["owner"], f"{r['pct']}% of ₹{r['target'] / 1e5:.1f} L", f"win {r['win'] if r['win'] is not None else '–'}% ({r['won']} won · {r['lost']} lost)",
			r["month"], None, None, "green" if r["pct"] >= 100 else "amber" if r["pct"] >= 60 else "red") for r in rows]}


def _waiting(quotes, today) -> dict:
	raw = []
	for q in quotes:
		if q.docstatus != 1 or q.status not in OPEN_QUOTE:
			continue
		days = date_diff(today, getdate(q.transaction_date))
		b = R.wait_bucket(days)
		if b:
			raw.append({"q": q, "days": days, "bucket": b, "by": q.by, "value": flt(q.base_net_total)})
	raw.sort(key=lambda r: -r["days"])
	buckets = {n: [len([r for r in raw if r["bucket"] == n]), sum(r["value"] for r in raw if r["bucket"] == n)] for n in R.WAIT_BUCKETS}
	people = {}
	for r in raw:
		p = people.setdefault(_name(r["by"]), {n: 0 for n in R.WAIT_BUCKETS})
		p[r["bucket"]] += 1
	return {"key": "waiting", "kind": "waiting", "value": len(raw), "buckets": [[n, *buckets[n]] for n in R.WAIT_BUCKETS],
		"people": [[k, v[30], v[15], v[7]] for k, v in sorted(people.items(), key=lambda x: -sum(x[1].values()))],
		"raw": raw, "rows": [_row(r["by"], r["q"].customer_name or r["q"].party_name, f"{r['q'].name} · {r['days']} days · {r['q'].status}",
			r["value"], "Quotation", r["q"].name, "red" if r["bucket"] == 30 else "amber" if r["bucket"] == 15 else None) for r in raw]}


def _customers(orders, fy_start, today) -> dict:
	fy, two = {}, {}
	last, last_by = {}, {}
	for o in orders:
		d = getdate(o.transaction_date)
		k = o.customer
		two[k] = two.get(k, 0.0) + flt(o.base_net_total)
		if d >= fy_start:
			fy[k] = fy.get(k, 0.0) + flt(o.base_net_total)
		if k not in last or d > last[k]:
			last[k], last_by[k] = d, o.by
	names = {o.customer: o.customer_name or o.customer for o in orders}
	top = sorted(fy.items(), key=lambda x: -x[1])[:10]
	a_list = [k for k, _v in sorted(two.items(), key=lambda x: -x[1])[:20]]
	silent = [k for k in a_list if date_diff(today, last[k]) > R.SILENT_DAYS]
	silent_rows = [_row(last_by[k], names[k], f"last order {last[k]} · {date_diff(today, last[k])} days", two[k], "Customer", k, "red") for k in silent]
	return {"key": "customers", "kind": "customers", "value": len(top),
		"top": [_row(last_by[k], names[k], f"last order {last[k]}", v, "Customer", k) for k, v in top],
		"silent": silent_rows, "rows": [_row(last_by[k], names[k], f"FY · last order {last[k]}", v, "Customer", k) for k, v in top] + silent_rows}
