# MD Dashboard App

Scope: [docs/scope.md.md](docs/scope.md.md)

Node.js/TypeScript/Express/Prisma backend on Postgres, React/TypeScript (Vite) frontend. All v1 sections from the scope doc are built: auth, sales entry (retail + digital), inventory movement entry, the task checklist, and the MD dashboard (company-wide + per-outlet sales/inventory rollups, filterable by day/week/month).

## Stack

- **Backend:** Node.js, TypeScript, Express, Prisma ORM, Postgres, JWT auth, bcrypt password hashing
- **Frontend:** React, TypeScript, Vite, React Router

## Roles & outlets

- `MD` — sales/inventory dashboard (company-wide + per-outlet rollups) and task assignment. Does not include the admin panel.
- `OUTLET_STAFF` — tied to one outlet, which is one of:
  - `RETAIL` (7 physical stores: Ikoyi, Ikota, Admiralty, Airport, Port Harcourt, Benin, Abuja) — enters daily orders/sales + a footfall log (walk-ins, buyers, optional visitor contact details)
  - `DIGITAL` — each Customer Success Associate has their own account and their own monthly sales target; multiple staff can share the Digital outlet, each entering their own daily numbers
- `DISTRIBUTION_STAFF` — tied to the Distribution Store outlet, logs inventory movements (category + quantity + destination retail outlet) leaving distribution each day
- `ADMIN` — manages staff accounts (create/edit/deactivate), outlets (create/rename/deactivate), and views the cross-outlet audit trail. No access to the MD sales/task dashboard.

## Prerequisites

- Node.js 18+ and npm
- A running Postgres instance (local install, or Docker: `docker run --name md-dashboard-db -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=md_dashboard -p 5432:5432 -d postgres:16`)

## Backend setup

```bash
cd backend
npm install
cp .env.example .env   # edit DATABASE_URL / JWT_SECRET if needed
npm run prisma:migrate -- --name init
npm run seed
npm run dev
```

The API runs on `http://localhost:4000`. Health check: `GET /health`.

Seed creates the 7 retail outlets + Digital + Distribution Store, and demo users (password `password123` for all):

| Role | Email |
|---|---|
| MD | md@example.com |
| Admin | admin@example.com |
| Retail outlet staff (Ikoyi) | ikoyi.staff@example.com |
| Digital CS Associate | cs1.digital@example.com |
| Digital CS Associate | cs2.digital@example.com |
| Distribution staff | distribution.staff@example.com |

## Frontend setup

```bash
cd frontend
npm install
npm run dev
```

Runs on `http://localhost:5173` and proxies `/api` to the backend on port 4000. Log in with any of the seeded accounts above — each role lands on its own home page (`/md`, `/outlet`, `/distribution`, `/admin`).

## API

- `POST /api/auth/login` — `{ email, password }` → `{ token, user }`
- `GET /api/auth/me` — requires auth → `{ user }`
- `GET /api/outlets` — requires auth → list of active outlets (`?includeInactive=true` for everything, used by the admin panel)
- `POST /api/outlets` — requires `ADMIN` → `{ name, type }`
- `PATCH /api/outlets/:id` — requires `ADMIN` → `{ name }` (rename only; `type` is immutable once created)
- `PATCH /api/outlets/:id/active` — requires `ADMIN` → `{ isActive }`; deactivated outlets drop out of every staff-facing dropdown
- `POST /api/sales-entries` — requires `OUTLET_STAFF` → `{ date, orders, totalAmount, footfall?, callActivity?, platformSales? }` (footfall is `RETAIL`-only; `callActivity` and `platformSales` are `DIGITAL`-only; `platformSales` — `{ whatsappAmount, instagramAmount, websiteAmount }` — must sum to `totalAmount`; one entry per user per outlet per date)
- `GET /api/sales-entries/mine` — requires `OUTLET_STAFF` → the logged-in user's own recent entries
- `POST /api/inventory-movements` — requires `DISTRIBUTION_STAFF` → `{ date, category, quantity, destinationOutletId }` (`category` is `BED` | `BATH` | `HOME_SCENT`; destination must be a `RETAIL` outlet)
- `GET /api/inventory-movements/mine` — requires `DISTRIBUTION_STAFF` → the logged-in user's own recent movements
- `GET /api/users` — requires `MD` → active `OUTLET_STAFF`/`DISTRIBUTION_STAFF` staff, for the task-assignment dropdown
- `GET /api/users/staff` — requires `ADMIN` → all `OUTLET_STAFF`/`DISTRIBUTION_STAFF` accounts with full detail (`isActive`, `monthlyTarget`, outlet)
- `POST /api/users` — requires `ADMIN` → `{ name, email, password, role, outletId?, monthlyTarget? }` (`role` must be `OUTLET_STAFF` or `DISTRIBUTION_STAFF`)
- `PATCH /api/users/:id` — requires `ADMIN` → partial update of name/email/password/role/outletId/monthlyTarget (only for `OUTLET_STAFF`/`DISTRIBUTION_STAFF` accounts — MD/ADMIN accounts aren't editable through this endpoint)
- `PATCH /api/users/:id/active` — requires `ADMIN` → `{ isActive }`; deactivated users are blocked at login and dropped from the task-assignment list
- `POST /api/tasks` — requires `MD` → `{ title, description?, assignedToId, dueDate? }`
- `GET /api/tasks` — requires `MD` → all tasks
- `GET /api/tasks/mine` — requires `OUTLET_STAFF`/`DISTRIBUTION_STAFF` → tasks assigned to the logged-in user
- `PATCH /api/tasks/:id/status` — requires being the task's assignee → `{ status }` (`NOT_STARTED` | `IN_PROGRESS` | `BLOCKED` | `DONE`)
- `GET /api/dashboard/sales?from=YYYY-MM-DD&to=YYYY-MM-DD` — requires `MD` → company total, per-outlet breakdown, per-Digital-CS-Associate breakdown (with pro-rated target for the range)
- `GET /api/dashboard/inventory?from=YYYY-MM-DD&to=YYYY-MM-DD` — requires `MD` → total quantity moved, breakdown by category and by destination outlet
- `GET /api/audit?from=&to=&outletId=&userId=&limit=` — requires `ADMIN` → merged, date-sorted feed across sales, footfall, call activity, platform sales, and inventory movements, each showing who submitted it

## Open items from the scope doc

- Numeric target/threshold flagging (e.g. sales below X highlighted) — not built; only the Digital CS Associate target comparison exists so far.
- Everything explicitly out of scope for v1 (stock-level alerts, Odoo sync, full PM features, native mobile) remains out of scope, per the doc.

## Known limitations

- Deactivating a user blocks *future* logins but doesn't revoke an already-issued JWT — a deactivated user stays signed in until their token naturally expires (`JWT_EXPIRES_IN`, default 12h). There's no token blacklist/session-revocation mechanism in this app.
