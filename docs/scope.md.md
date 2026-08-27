# MD Dashboard App — Scope v0.1

**Purpose:** Give the MD a single end-of-day view of sales, inventory movement, and project/task status across all channels and outlets, filterable by day/week/month. Built as an independent system (not reading from Odoo) so it can serve as a secondary data point for audit to cross-check against Odoo.

---

## 1. Channels / Outlets / Reporting Structure

There are two distinct reporting flows, not one:

**Sales channels** (report sales only) — 8 total:
- Digital (socials + website)
- Ikoyi
- Ikota
- Admiralty
- Airport
- Port Harcourt
- Benin
- Abuja

**Inventory movement** — reported by the **distribution store**, not by the outlets:
- Distribution reports quantity of items leaving distribution each day, and destination outlet
- Outlets do **not** currently confirm receipt or report movement on their end — items are bulky, making receipt-side tracking impractical for now. This may be added later.

So an outlet's row in this system only ever has sales data; the distribution store's row only ever has inventory movement data. They are not the same reporting entity.

## 2. Core Sections

### 2.1 Sales Summary
- Daily entry, per outlet/channel
- MD view: filterable by day / week / month
- Rollup: company-wide total + per-outlet breakdown

### 2.2 Inventory Movement (not stock levels)
- Reported by the **distribution store only** — not by the 7 outlets
- **v1 does NOT report stock-on-hand or trigger low/out-of-stock alerts** — current inventory records are known to be inaccurate; alerts would be misleading until that's resolved
- **What v1 DOES report:** quantity of items leaving distribution each day, and destination outlet
- No receipt confirmation on the outlet side for now (bulky items make this impractical currently) — may be added later
- Low/out-of-stock alerting is a planned v2 feature once inventory accuracy is fixed elsewhere

### 2.3 Project / Task Checklist
- MD creates and assigns tasks to managers
- MD follows up on status (not yet started / in progress / done)
- Simple checklist view, not a full project management tool for v1

## 3. Users & Roles

- **MD** — views all dashboards, filters by date range and outlet, creates/assigns/follows up on tasks
- **Outlet staff** (8 sales channels) — enter daily sales for their outlet only
- **Distribution store staff** — enter daily inventory movement (qty out + destination outlet) — separate role, separate data, no overlap with sales entry
- **Managers** — receive assigned tasks, update status

*(Open question: does MD need to see who entered which number, for audit traceability? Likely yes — flag for build.)*

## 4. Platform

- Web app, both for staff data entry and MD's dashboard view
- Mobile-responsive is a nice-to-have but not the v1 priority (web first, per earlier direction)

## 5. Why This Is a Separate System (not reading Odoo)

Staff already use Odoo for actual operations, but this app is intentionally a second, independent point of data entry. This lets audit compare what staff report here against what's recorded in Odoo, surfacing discrepancies — this is a deliberate design choice, not a data-sync gap to fix later.

## 6. Explicitly Out of Scope for v1

- Stock-level/low-stock alerts (deferred to v2, pending inventory accuracy fix)
- Any live sync/integration with Odoo
- Full project management features (dependencies, timelines) — checklist only for now
- Mobile native app

## 7. Future Expansion (MD has flagged more will come)

- Additional dashboard widgets/metrics as MD requests them
- Possible low/out-of-stock alerting once inventory data is trustworthy
- Possible traceability/audit-log view showing entry history per user

## 8. Open Questions

- [ ] Does MD need to see who entered each number (audit trail)?
- [ ] What counts as a "sale" for Digital — order placed, or payment confirmed?
- [ ] Task statuses needed — just done/not done, or more granular (not started / in progress / blocked / done)?
- [ ] Any numeric target/threshold MD wants flagged (e.g. daily sales below X highlighted)?

---

## Starting With Claude Code

This is a good first build — read-heavy, single clear owner (MD), no dependency on the bigger ERP foundation yet, since it's an intentionally separate system.

**Suggested build order:**
1. **Auth + users** — simple login, roles (MD vs outlet staff vs manager). Doesn't need the full multi-tenant Identity layer from the ERP doc, since this is one internal app, not a client-facing platform product.
2. **Data entry forms** — sales entry and inventory movement entry, each tagged to outlet/channel and date, submitted by staff
3. **Task/checklist feature** — MD creates and assigns, managers update status
4. **MD dashboard view** — aggregates entries with day/week/month filters and per-outlet breakdown; build this last since it depends on data already existing to display

**How to brief Claude Code**, one prompt per step above, e.g.:
> "Build the sales entry form: outlet dropdown (7 retail outlets + Digital), date, amount, submitted by [logged-in user]. Save to Postgres. Use Node.js/TypeScript backend, React frontend."

Then once entry works and you have some real test data in the database, build the dashboard view against it — much easier to build a summary/filter view when there's actual data to query rather than guessing at the shape.
