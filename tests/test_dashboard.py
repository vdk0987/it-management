from datetime import timedelta

from app.business import today_ist
from tests.helpers import add_asset, add_employee, add_subscription


def test_summary_includes_retired_assets_and_active_subscription_values(
    client, db_session
):
    employee = add_employee(db_session)
    for status, price in [
        ("Available", "1000"),
        ("Assigned", "2000"),
        ("Under Maintenance", "3000"),
        ("Retired", "4000"),
    ]:
        add_asset(
            db_session,
            status=status,
            price=price,
            employee_id=employee.id if status == "Assigned" else None,
        )
    add_subscription(db_session, cost="1200", cycle="Yearly", total=4, used=3)
    add_subscription(db_session, status="Cancelled", cost="99999", used=0)
    data = client.get("/dashboard/summary").json()["data"]
    assert data["total_assets"] == 4
    assert data["total_purchase_value"] == "10000.00"
    assert (data["assigned_assets"], data["available_assets"]) == (1, 1)
    assert data["maintenance_assets"] == 1
    assert data["active_subscriptions"] == 1
    assert data["monthly_expense"] == "100.00"
    assert data["annual_expense"] == "1200.00"
    assert data["unused_licenses"] == 1
    assert data["unused_license_cost"] == "25.00"


def test_expenses_monthly_and_annual_totals(client, db_session):
    add_subscription(db_session, cost="10000", cycle="Monthly")
    add_subscription(
        db_session, cost="24000", cycle="Yearly",
        category="Developer Tools", provider="Yearly Vendor",
    )
    add_subscription(
        db_session, cost="30000", cycle="Quarterly",
        category="Cloud Infrastructure", provider="Quarterly Vendor",
    )
    data = client.get("/dashboard/expenses").json()["data"]
    assert data["monthly_total"] == "22000.00"
    assert data["annual_total"] == "264000.00"


def test_cancelled_subscriptions_are_excluded_from_expenses(client, db_session):
    add_subscription(db_session, cost="100", cycle="Monthly")
    add_subscription(db_session, status="Cancelled", cost="24000", cycle="Yearly")
    data = client.get("/dashboard/expenses").json()["data"]
    assert data["monthly_total"] == "100.00"
    assert data["annual_total"] == "1200.00"
    assert len(data["by_category"]) == 1


def test_upcoming_renewals_include_both_window_boundaries(client, db_session):
    today = today_ist()
    add_subscription(db_session, name="Today", renewal=today)
    add_subscription(db_session, name="End", renewal=today + timedelta(days=30))
    add_subscription(db_session, name="Late", renewal=today + timedelta(days=31))
    add_subscription(db_session, name="Past", renewal=today - timedelta(days=1))
    add_subscription(db_session, name="Cancelled", status="Cancelled", renewal=today)
    data = client.get("/dashboard/upcoming-renewals").json()["data"]
    assert [item["subscription_name"] for item in data] == ["Today", "End"]


def test_warranty_window_excludes_retired_and_includes_boundaries(
    client, db_session
):
    today = today_ist()
    add_asset(db_session, name="Today", warranty=today)
    add_asset(db_session, name="End", warranty=today + timedelta(days=30))
    add_asset(db_session, name="Late", warranty=today + timedelta(days=31))
    add_asset(db_session, name="Past", warranty=today - timedelta(days=1))
    add_asset(db_session, name="Retired", status="Retired", warranty=today)
    data = client.get("/dashboard/warranty-expiring").json()["data"]
    assert [item["asset_name"] for item in data] == ["Today", "End"]


def test_asset_distribution_counts_categories_and_statuses(client, db_session):
    employee = add_employee(db_session)
    add_asset(db_session, category="Laptop", status="Available")
    add_asset(db_session, category="Laptop", status="Retired")
    add_asset(
        db_session, category="Monitor", status="Assigned", employee_id=employee.id
    )
    data = client.get("/dashboard/asset-distribution").json()["data"]
    assert data["by_category"] == [
        {"name": "Laptop", "count": 2},
        {"name": "Monitor", "count": 1},
    ]
    assert data["by_status"] == [
        {"name": "Assigned", "count": 1},
        {"name": "Available", "count": 1},
        {"name": "Retired", "count": 1},
    ]
