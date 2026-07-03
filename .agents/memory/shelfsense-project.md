---
name: ShelfSense AI project
description: Key decisions and sharp edges for the ShelfSense AI food inventory platform.
---

## Auth
- JWT stored in localStorage under key `shelfsense_token`
- JWT secret falls back to hardcoded string if `SESSION_SECRET` env not set
- Custom `AuthContext` (not a library) manages token lifecycle and attaches it via `setAuthTokenGetter` from the API client
- Admin demo: `admin@shelfsense.ai` / `admin123`; Manager: `jane@shelfsense.ai` / `manager123`

## Priority logic
- Computed at query time in `artifacts/api-server/src/lib/expiry.ts`, NOT stored in DB
- safe = 30+ days, warning = 7-30 days, critical = 0-7 days, expired = negative days

## Alerts
- Auto-generated on each `GET /alerts` by scanning the current inventory state
- No deduplication logic in DB — `onConflictDoNothing()` is called but the unique constraint is not defined (may create duplicate alerts over time)

**Why:** Simpler than a scheduled job for the first build; revisit if alerts become noisy.

## OpenAPI body schema naming
- Use entity-shaped names (`InventoryInput`, `InventoryUpdate`) never operation-shaped (`CreateInventoryBody`)
- Operation-shaped names cause TS2308 collisions between generated Zod schemas and TypeScript types

**How to apply:** Before adding any new POST/PUT/PATCH endpoint to the spec, name the requestBody schema after the entity, not the operation.

## Reports
- Report rows are persisted in DB but data is computed on-demand from inventory table
- Download URL is `/api/reports/{id}/download` but the download endpoint itself is not implemented yet

## DB schema files
- `lib/db/src/schema/users.ts` — users with role enum
- `lib/db/src/schema/inventory.ts` — inventory items
- `lib/db/src/schema/alerts.ts` — alerts
- `lib/db/src/schema/reports.ts` — report metadata
