# ShelfSense AI

A professional enterprise SaaS platform for food inventory and expiry management — helping supermarkets, warehouses, restaurants, and food distributors reduce waste using FEFO (First Expired First Out).

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/shelfsense run dev` — run the frontend (port 19735)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string, `SESSION_SECRET` — JWT signing secret

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, Recharts, Wouter, React Hook Form, Framer Motion, Lucide React
- API: Express 5 + JWT auth (bcryptjs + jsonwebtoken)
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- Frontend: `artifacts/shelfsense/src/` — React pages and components
- API server: `artifacts/api-server/src/routes/` — Express route handlers
- Auth middleware: `artifacts/api-server/src/middlewares/auth.ts`
- Expiry logic: `artifacts/api-server/src/lib/expiry.ts`
- DB schema: `lib/db/src/schema/` — users, inventory, alerts, reports tables
- OpenAPI spec: `lib/api-spec/openapi.yaml` — source of truth for API contracts
- Generated hooks: `lib/api-client-react/src/generated/`

## Architecture decisions

- JWT auth stored in localStorage under key `shelfsense_token`; custom AuthContext manages lifecycle
- Priority levels computed at query time (not stored): safe (30+ days), warning (7-30 days), critical (0-7 days), expired
- FEFO recommendations are a read-only computed endpoint — not persisted
- Alerts auto-generated on each GET /alerts request by scanning current inventory state
- Reports currently generate metadata in DB; data computed on-demand from inventory table

## Product

- Login/Register with JWT authentication and role-based access (Admin / Inventory Manager)
- Dashboard with KPI cards, bar/pie/line charts, recent alerts
- Inventory management with search, filter, sort, pagination, add/edit/delete modals
- Smart Expiry Engine with priority color coding (green/yellow/orange/red)
- FEFO Recommendations: Sell First / Medium / Low Priority
- Alert Center: expiring soon, expired, low stock, critical stock alerts
- Analytics: expiry trend, value by category, waste cost, top expiring products
- Reports: generate inventory/expiry/waste reports in JSON or CSV
- Settings: profile, change password, dark mode toggle

## Demo credentials

- Admin: `admin@shelfsense.ai` / `admin123`
- Manager: `jane@shelfsense.ai` / `manager123`

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Always re-run codegen after changing `lib/api-spec/openapi.yaml`
- Body schemas in OpenAPI must use entity-shaped names (e.g. `InventoryInput`), never operation-shaped (e.g. `CreateInventoryBody`) to avoid TS2308 collisions
- `date(..., { mode: "string" })` for calendar fields, `timestamp(..., { withTimezone: true })` for instants
- Restart API Server workflow after any backend route changes (it rebuilds with esbuild)

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
