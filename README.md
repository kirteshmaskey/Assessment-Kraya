# Kraya Procurement Backend

A backend for a simplified procurement platform: JWT authentication, role-based access control (RBAC), and the core modules - **Item, Indent, MI, Vendor, RFQ**, plus vendor **Quotes**.

**Stack:** TypeScript | NestJS | PostgreSQL | Prisma | JWT | REST.

## Prerequisites

- Node.js 22+ (see `.nvmrc`)
- Docker (for PostgreSQL) - or a local PostgreSQL instance

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Start PostgreSQL (mapped to host port 5433)
docker compose up -d db

# 3. Configure environment
cp .env.example .env

# 4. Generate the Prisma client and apply migrations
npm run prisma:generate
npm run prisma:migrate

# 5. Run (the super admin is auto-created on first startup)
npm run start:dev
```

API base URL: `http://localhost:3000/api` (health check: `GET /api/health`).

A **super admin** is auto-created on startup from env (created only if missing).

## Functionality

- **Auth** - register, login with **email or phone** + password, JWT; `GET /auth/me`.
- **Roles & Permissions** (admin only) - create/update roles and set a permission map per entity (`item`, `indent`, `mi`, `rfq`, `vendor`) × action (`create`, `read`, `update`, `delete`).
- **Users** (admin only) - list, assign roles (≥1 required), activate/deactivate.
- **Authorization** - admin users bypass all checks; normal users are validated on `(entity, action)` from the union of their roles' permissions.
- **Item** - CRUD, filters + pagination, **soft delete**. An item becomes **locked** (non-editable/deletable) once referenced by an Indent, MI, or RFQ (`is_locked` is derived).
- **Indent** - create with items; status workflow `DRAFT → SUBMITTED → APPROVED | REJECTED`; editable only in `DRAFT`.
- **MI (Material Issue)** - create with items, optional indent link; `DRAFT → ISSUED`.
- **Vendor** - CRUD + a **separate vendor authentication realm** (vendors log in independently).
- **RFQ** - create with items, attach vendors, `DRAFT → SENT → CLOSED`.
- **Quotes** - a vendor sees RFQs sent to them and submits a quote (`quantity` + `per_unit_rate` per line); the company views received quotes.
- **Cross-cutting** - DTO validation, standardized error handling, offset pagination (`page`/`limit`) with a `{ data, meta }` envelope, basic filtering, and rate limiting.

## API documentation

A ready-to-import Postman collection is in [`postman/`](postman/):

- `Kraya Procurement API.postman_collection.json`.

## Environment variables

| Variable | Description | Default |
|---|---|---|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://kraya:kraya@localhost:5433/kraya?schema=public` |
| `PORT` | HTTP port | `3000` |
| `NODE_ENV` | `development` \| `production` | `development` |
| `JWT_SECRET` | JWT signing secret | - |
| `JWT_EXPIRES_IN` | Access token TTL | `1d` |
| `SUPER_ADMIN_EMAIL` / `_PHONE` / `_PASSWORD` | Seeded super admin | `admin@kraya.com` / `+919876543210` / `Admin@123` |
| `THROTTLE_TTL` / `THROTTLE_LIMIT` | Rate-limit window (ms) / requests | `60000` / `100` |

## Assumptions

- **RBAC storage:** each role holds a JSON permission map (matching the assessment's example). A user's effective permissions are the union across their roles; `is_admin` bypasses all checks.
- **Registration:** a new user has **no roles** and is denied RBAC-gated routes until an admin assigns at least one.
- **Company scope:** no Company module; `company_id` is an optional passthrough field on entities (nullable) and cross-company isolation is out of scope.
- **Super admin:** auto-seeded on startup from env; created only if it doesn't already exist.
- **Item lock:** `is_locked` is **derived** at read time (referenced by any Indent/MI/RFQ) - not a stored column; locked items reject update/delete with `409`.
- **Business identifiers:** `item_id` is a client-provided unique code; `indent_number`/`mi_number`/`rfq_number` are auto-generated sequentially (e.g. `IND-000001`).
- **Vendor auth:** vendors authenticate in a separate JWT realm (a `type` claim distinguishes user vs vendor tokens); vendors are provisioned by staff with an initial password.
- **Quotes:** one quote per vendor per RFQ; a vendor may quote only on `SENT` RFQs they are attached to.
- **MI–Indent link:** optional; only the indent's existence is validated (no status/subset constraints).
- **Money & quantity:** stored as `Decimal(14,2)` and serialized as strings.
- **Soft delete:** applied to Item (`deleted_at`); soft-deleted records are excluded from reads.
