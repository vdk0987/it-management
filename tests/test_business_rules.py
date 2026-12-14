from datetime import date
from decimal import Decimal

from app.business import license_utilization
from tests.helpers import add_asset, add_employee, add_subscription


def test_renewal_cycles_and_month_end_dates(client, db_session):
    expected = {
        "Monthly": date(2027, 2, 15),
        "Quarterly": date(2027, 4, 15),
        "Half-Yearly": date(2027, 7, 15),
        "Yearly": date(2028, 1, 15),
    }
    for cycle, renewal_date in expected.items():
        subscription = add_subscription(
            db_session, cycle=cycle, start=date(2026, 1, 15),
            renewal=date(2027, 1, 15),
        )
        response = client.post(f"/subscriptions/{subscription.id}/renew")
        assert response.json()["data"]["next_renewal_date"] == renewal_date.isoformat()
    subscription = add_subscription(
        db_session, cycle="Monthly", start=date(2026, 1, 31),
        renewal=date(2027, 1, 31),
    )
    response = client.post(f"/subscriptions/{subscription.id}/renew")
    assert response.json()["data"]["next_renewal_date"] == "2027-02-28"


def test_license_utilization_is_sixty_percent(client, db_session):
    subscription = add_subscription(db_session, total=20, used=12)
    data = client.get(f"/subscriptions/{subscription.id}").json()["data"]
    assert license_utilization(20, 12) == Decimal("60")
    assert data["license_utilization"] == 60.0


def test_assignment_rules_and_unassignment(client, db_session):
    active = add_employee(db_session)
    inactive = add_employee(db_session, status="Inactive")
    available = add_asset(db_session)
    retired = add_asset(db_session, status="Retired")
    assert client.post(
        f"/assets/{available.id}/assign", json={"employee_id": inactive.id}
    ).status_code == 409
    assert client.post(
        f"/assets/{retired.id}/assign", json={"employee_id": active.id}
    ).status_code == 409
    assigned = client.post(
        f"/assets/{available.id}/assign", json={"employee_id": active.id}
    ).json()["data"]
    assert assigned["asset_status"] == "Assigned"
    unassigned = client.post(f"/assets/{available.id}/unassign").json()["data"]
    assert unassigned["asset_status"] == "Available"
    assert unassigned["assigned_employee_id"] is None


def test_warranty_before_purchase_is_rejected(client):
    response = client.post(
        "/assets",
        json={
            "asset_code": "INVALID",
            "asset_name": "Invalid Warranty",
            "asset_category": "Laptop",
            "brand": "Test",
            "model": "Model",
            "serial_number": "INVALID-SERIAL",
            "purchase_date": "2027-02-01",
            "purchase_price": "100.00",
            "warranty_expiry_date": "2027-01-31",
        },
    )
    assert response.status_code == 422
    assert response.json()["error"]["code"] == "VALIDATION_ERROR"


def test_used_licenses_cannot_exceed_total(client):
    response = client.post(
        "/subscriptions",
        json={
            "subscription_name": "Invalid Licenses",
            "service_provider": "Test",
            "subscription_category": "Security",
            "subscription_cost": "100.00",
            "billing_cycle": "Monthly",
            "subscription_start_date": "2026-01-01",
            "next_renewal_date": "2026-02-01",
            "total_licenses": 10,
            "used_licenses": 11,
        },
    )
    assert response.status_code == 422
    assert response.json()["error"]["code"] == "VALIDATION_ERROR"


def test_cancelled_subscription_cannot_be_renewed(client, db_session):
    subscription = add_subscription(db_session, status="Cancelled")
    response = client.post(f"/subscriptions/{subscription.id}/renew")
    assert response.status_code == 409
    assert response.json()["error"]["code"] == "CONFLICT"
