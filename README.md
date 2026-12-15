# Smart IT Asset & Subscription Management System

## Overview

A web application for managing employees, IT assets, software subscriptions, and related cost and renewal information.

## Features implemented

- Employee directory with create, edit, status filtering, assigned-asset views, and case-insensitive partial department filtering.
- Asset inventory with search, filters, sorting, assignment, unassignment, and status changes.
- Subscription management with license-utilization calculations and calendar-cycle renewal.
- Dashboard with summary metrics, expense and asset-status charts, upcoming renewals, expiring warranties, and low-utilization subscriptions.
- Responsive interface with persistent light and dark themes.

## Technology stack

- Backend: FastAPI, SQLAlchemy 2.x (synchronous), Pydantic 2, psycopg 3.
- Database: PostgreSQL 16.
- Frontend: React, Vite, `react-router-dom` 6, Bootstrap 5 CSS, Recharts 2, and native `fetch`.

## Project structure

```text
backend/app/        API application, routers, schemas, models, and business rules
backend/reset_db.py Database reset and seed script
backend/requirements.txt
db/schema.sql       PostgreSQL schema
db/seed.sql         Sample employees, assets, and subscriptions
db/init-test.sql    Creates the test database on first PostgreSQL initialization
frontend/src/       React pages, components, API helper, and formatting
tests/              Pytest API and business-rule tests
screenshots/        Application screenshots
```

## Prerequisites

- Python 3 and pip.
- Node.js and npm.
- Docker Compose v2, or a separately running PostgreSQL 16 instance.

## Installation instructions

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

## Database creation and configuration

Start PostgreSQL with:

```sh
docker compose up -d
```

The Compose service uses PostgreSQL 16, creates the `payassured` database, and publishes container port 5432 on host port 5462 in this checkout. Its initialization script creates `payassured_test` when the database volume is first initialized.

The example `.env` URLs use host port 5432. With the current Compose mapping, edit both `DATABASE_URL` and `TEST_DATABASE_URL` in the copied root `.env` to use host port 5462 before running the commands below. If you change Compose to publish `5432:5432`, leave the example URLs as-is.

Initialize the application schema and sample records from the repository root:

```sh
python backend/reset_db.py
```

The reset script reads `DATABASE_URL` from the root `.env` and executes `db/schema.sql`, followed by `db/seed.sql`. It drops and recreates the application tables, so existing application data is replaced. Use `--no-seed` to skip sample records.

## Sample data setup instructions

Sample employees, assets, and subscriptions are loaded from `db/seed.sql` by the reset command. To reset the application database without loading sample records, run `python backend/reset_db.py --no-seed`.

For tests, set `TEST_DATABASE_URL` in the root `.env`. The test fixture resets that database without loading seed records. The Compose initialization script creates the test database only when PostgreSQL initializes a new data volume.

## Backend setup instructions

Install dependencies as described above, then run from the `backend/` directory with the virtual environment activated:

```sh
uvicorn app.main:app --reload
```

The interactive API documentation is available at <http://localhost:8000/docs>.

## Frontend setup instructions

Run from the `frontend/` directory:

```sh
npm run dev
```

Vite serves the frontend at <http://localhost:5173>. To create a production build:

```sh
npm run build
```

## Environment variable configuration

| Variable | Purpose |
| --- | --- |
| `POSTGRES_USER` | PostgreSQL user used by Compose. |
| `POSTGRES_PASSWORD` | PostgreSQL password used by Compose; replace the example outside local development. |
| `DATABASE_URL` | Application PostgreSQL URL using `postgresql+psycopg://`; host port must match the Compose mapping. |
| `TEST_DATABASE_URL` | Test PostgreSQL URL; required by pytest and must point to the test database. |
| `CORS_ORIGINS` | Comma-separated allowed browser origins; the example allows `http://localhost:5173`. |
| `VITE_API_URL` | Frontend API base URL; the example uses `http://localhost:8000`. |

## API endpoint documentation

All routes are unprefixed and return the standard success/error envelope.

- Employees: `GET/POST /employees`, `GET/PATCH /employees/{id}`. List filters: `department` (case-insensitive substring), `status`. Employee detail includes assigned assets.
- Assets: `GET/POST /assets`, `GET/PATCH /assets/{id}`, `POST /assets/{id}/assign`, `POST /assets/{id}/unassign`. List filters include `status`, `category`, `assigned_employee_id`, and `search`; sorting supports `purchase_price` or `purchase_date` with `asc`/`desc`.
- Subscriptions: `GET/POST /subscriptions`, `GET/PATCH /subscriptions/{id}`, `POST /subscriptions/{id}/renew`. List filters include `status`, `category`, `billing_cycle`, and `search`.
- Dashboard: `GET /dashboard/summary`, `/dashboard/expenses`, `/dashboard/upcoming-renewals`, `/dashboard/warranty-expiring`, and `/dashboard/asset-distribution`.

## Business logic explanation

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

![Dashboard](screenshots/dashboard-1.png)

More screenshots are available in the `screenshots/` directory.

## Tests

After configuring `TEST_DATABASE_URL` and starting PostgreSQL, run from the repository root:

```sh
pytest
```

The test fixture resets the test database before each test and does not load seed records.

## Known limitations

- There is no authentication.
- List endpoints do not provide pagination.
- Employee, asset, and subscription statuses do not change automatically as dates pass.
- Month-end renewal dates can drift: a renewal from January 31 moves to February 28, then to March 28.
