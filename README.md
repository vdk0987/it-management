# Smart IT Asset & Subscription Management System

## Overview

A web application for managing employees, IT assets, software subscriptions, and related cost and renewal information.

## Features

- Employee directory with create, edit, department/status filters, and assigned-asset views.
- Asset inventory with search, filters, sorting, assignment, unassignment, and status changes.
- Subscription management with license-utilization calculations and calendar-cycle renewal.
- Dashboard with summary metrics, expense and asset-status charts, upcoming renewals, expiring warranties, and low-utilization subscriptions.

## Stack

- Backend: FastAPI, SQLAlchemy 2.x (synchronous), Pydantic 2, psycopg 3.
- Database: PostgreSQL 16.
- Frontend: React, Vite, `react-router-dom` 6, Bootstrap 5 CSS, Recharts 2, and native `fetch`.

## Structure

```text
backend/app/       API application, routers, schemas, models, and business rules
backend/reset_db.py
backend/requirements.txt
db/init-test.sql   Creates the test database during PostgreSQL initialization
frontend/src/      React pages, components, API helper, and formatting
tests/             Pytest API and business-rule tests
```

`db/schema.sql` and `db/seed.sql` are expected by the reset script but are not present in this checkout. There is also no `screenshots/` directory or screenshot content yet.

## Prerequisites

- Python 3 and pip.
- Node.js and npm.
- Docker Compose v2, or a separately running PostgreSQL 16 instance.

## Installation

Run from the repository root. Copy the example environment files only if you do not already have local `.env` files.

```sh
cp .env.example .env
python -m venv .venv
source .venv/bin/activate
python -m pip install -r backend/requirements.txt
cp frontend/.env.example frontend/.env
cd frontend
npm ci
cd ..
```

The example database credentials are for local development only.

## Database setup

Start PostgreSQL with:

```sh
docker compose up -d
```

The Compose service uses PostgreSQL 16 and creates the `payassured` database. Its initialization script also creates `payassured_test`. After the final SQL files are available, initialize and seed the application database from the repository root:

```sh
python backend/reset_db.py
```

The reset script reads `DATABASE_URL` from the root `.env`, executes `db/schema.sql`, then executes `db/seed.sql`. Use `--no-seed` to skip seed data. Use `--test` to select `TEST_DATABASE_URL`; tests reset that database without seeding.

## Seed data

Seed records are loaded from `db/seed.sql` by the reset script unless `--no-seed` is passed. That file is currently missing, so seed data cannot be loaded from this checkout.

## Backend run

After activating the virtual environment, run from `backend/`:

```sh
uvicorn app.main:app --reload
```

The interactive API documentation is available at <http://localhost:8000/docs>.

## Frontend run

Run from `frontend/`:

```sh
npm run dev
```

Vite serves the frontend at <http://localhost:5173>. To create a production build:

```sh
npm run build
```

## Environment variables

| Variable | Purpose |
| --- | --- |
| `POSTGRES_USER` | PostgreSQL user used by Compose. |
| `POSTGRES_PASSWORD` | PostgreSQL password used by Compose; replace the example outside local development. |
| `DATABASE_URL` | Application PostgreSQL URL using `postgresql+psycopg://`. |
| `TEST_DATABASE_URL` | Test PostgreSQL URL; tests require this value in the root `.env` or process environment. |
| `CORS_ORIGINS` | Comma-separated allowed browser origins; the example allows `http://localhost:5173`. |
| `VITE_API_URL` | Frontend API base URL; the example uses `http://localhost:8000`. |

## API endpoints

All routes are unprefixed and return the standard success/error envelope.

- Employees: `GET/POST /employees`, `GET/PATCH /employees/{id}`. List filters: `department`, `status`.
- Assets: `GET/POST /assets`, `GET/PATCH /assets/{id}`, `POST /assets/{id}/assign`, `POST /assets/{id}/unassign`. List filters include `status`, `category`, `assigned_employee_id`, and `search`; sorting supports `purchase_price` or `purchase_date` with `asc`/`desc`.
- Subscriptions: `GET/POST /subscriptions`, `GET/PATCH /subscriptions/{id}`, `POST /subscriptions/{id}/renew`. List filters include `status`, `category`, `billing_cycle`, and `search`.
- Dashboard: `GET /dashboard/summary`, `/dashboard/expenses`, `/dashboard/upcoming-renewals`, `/dashboard/warranty-expiring`, and `/dashboard/asset-distribution`.

## Business logic

- Business “today” uses the `Asia/Kolkata` timezone. Upcoming renewals and warranties use inclusive 30-day windows; retired assets are excluded from warranty alerts.
- Billing cycles represent 1, 3, 6, or 12 months. Renewal advances by calendar months, not fixed day counts.
- Monthly and annual equivalents are calculated from cycle cost. License utilization is `used / total * 100`; low utilization is strictly below 50%.
- Upcoming renewal lists include Active subscriptions only. Unused-license cost uses the monthly equivalent and unused-license proportion; expenses and unused-license totals include Active subscriptions only.
- Money uses Decimal arithmetic, unrounded values are summed first, and results are rounded to two decimal places at output. Total asset count and purchase value include Retired assets; statuses do not change automatically with dates.

## Design decisions

- `serial_number` is unique for each asset.
- Total asset purchase value includes Retired assets.
- The dashboard provides dedicated expense aggregation and asset-distribution endpoints in addition to its summary and date-window feeds.
- API field names follow the database columns; money is returned as a two-decimal string.

## Screenshots

No screenshots are currently available. Future screenshots can be added under `screenshots/`.

## Tests

After setting `TEST_DATABASE_URL` and restoring the required schema SQL, run from the repository root:

```sh
pytest
```

The test fixture resets the test database before each test and does not load seed records.

## Known limitations

- There is no authentication.
- List endpoints do not provide pagination.
- Employee, asset, and subscription statuses do not change automatically as dates pass.
- Month-end renewal dates can drift: a renewal from January 31 moves to February 28, then to March 28.
- `db/schema.sql` and `db/seed.sql` are absent, preventing database reset, seeding, and database-backed tests. The test suite also requires `TEST_DATABASE_URL`.
- The referenced `AGENTS.md`, `docs/api.md`, and `docs/rules.md` are not in the checkout; their contents were supplied in the task conversation.
