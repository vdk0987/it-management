DROP TABLE IF EXISTS assets, subscriptions, employees CASCADE;

CREATE OR REPLACE FUNCTION touch_updated_at() RETURNS trigger AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END $$ LANGUAGE plpgsql;

CREATE TABLE employees (
  id SERIAL PRIMARY KEY,
  employee_id VARCHAR(30) NOT NULL UNIQUE,
  employee_name VARCHAR(120) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  department VARCHAR(80) NOT NULL,
  employment_status VARCHAR(10) NOT NULL DEFAULT 'Active'
    CHECK (employment_status IN ('Active','Inactive')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE assets (
  id SERIAL PRIMARY KEY,
  asset_code VARCHAR(30) NOT NULL UNIQUE,
  asset_name VARCHAR(120) NOT NULL,
  asset_category VARCHAR(30) NOT NULL CHECK (asset_category IN
    ('Laptop','Desktop','Mobile Phone','Monitor','Networking Equipment','Accessories','Other')),
  brand VARCHAR(80) NOT NULL,
  model VARCHAR(80) NOT NULL,
  serial_number VARCHAR(80) NOT NULL UNIQUE,
  purchase_date DATE NOT NULL,
  purchase_price NUMERIC(12,2) NOT NULL CHECK (purchase_price > 0),
  warranty_expiry_date DATE NOT NULL,
  asset_status VARCHAR(20) NOT NULL DEFAULT 'Available'
    CHECK (asset_status IN ('Available','Assigned','Under Maintenance','Retired')),
  assigned_employee_id INTEGER REFERENCES employees(id) ON DELETE RESTRICT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (warranty_expiry_date >= purchase_date),
  CHECK ((asset_status = 'Assigned') = (assigned_employee_id IS NOT NULL))
);

CREATE TABLE subscriptions (
  id SERIAL PRIMARY KEY,
  subscription_name VARCHAR(120) NOT NULL,
  service_provider VARCHAR(120) NOT NULL,
  subscription_category VARCHAR(40) NOT NULL CHECK (subscription_category IN
    ('Productivity Software','Cloud Infrastructure','Artificial Intelligence','Developer Tools',
     'Security','Domain and Hosting','Communication','Other')),
  subscription_cost NUMERIC(12,2) NOT NULL CHECK (subscription_cost > 0),
  billing_cycle VARCHAR(12) NOT NULL CHECK (billing_cycle IN ('Monthly','Quarterly','Half-Yearly','Yearly')),
  subscription_start_date DATE NOT NULL,
  next_renewal_date DATE NOT NULL,
  total_licenses INTEGER NOT NULL CHECK (total_licenses > 0),
  used_licenses INTEGER NOT NULL DEFAULT 0 CHECK (used_licenses >= 0),
  subscription_status VARCHAR(10) NOT NULL DEFAULT 'Active'
    CHECK (subscription_status IN ('Active','Expired','Cancelled')),
  auto_renewal BOOLEAN NOT NULL DEFAULT FALSE,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (used_licenses <= total_licenses),
  CHECK (next_renewal_date >= subscription_start_date)
);

CREATE INDEX ix_emp_department ON employees(department);
CREATE INDEX ix_assets_status ON assets(asset_status);
CREATE INDEX ix_assets_category ON assets(asset_category);
CREATE INDEX ix_assets_employee ON assets(assigned_employee_id);
CREATE INDEX ix_assets_warranty ON assets(warranty_expiry_date);
CREATE INDEX ix_subs_status_renewal ON subscriptions(subscription_status, next_renewal_date);
CREATE INDEX ix_subs_cycle ON subscriptions(billing_cycle);

CREATE TRIGGER t_emp BEFORE UPDATE ON employees FOR EACH ROW EXECUTE FUNCTION touch_updated_at();
CREATE TRIGGER t_asset BEFORE UPDATE ON assets FOR EACH ROW EXECUTE FUNCTION touch_updated_at();
CREATE TRIGGER t_sub BEFORE UPDATE ON subscriptions FOR EACH ROW EXECUTE FUNCTION touch_updated_at();
