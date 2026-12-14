from datetime import timedelta
from decimal import Decimal
from uuid import uuid4

from app.business import today_ist
from app.models import Asset, Employee, Subscription


def add_employee(db, status="Active"):
    suffix = uuid4().hex
    employee = Employee(
        employee_id=f"E-{suffix[:20]}",
        employee_name="Test Employee",
        email=f"{suffix}@example.test",
        department="IT",
        employment_status=status,
    )
    db.add(employee)
    db.commit()
    db.refresh(employee)
    return employee


def add_asset(
    db,
    status="Available",
    category="Laptop",
    price="100.00",
    warranty=None,
    employee_id=None,
    name=None,
):
    suffix = uuid4().hex
    warranty = warranty or today_ist() + timedelta(days=100)
    asset = Asset(
        asset_code=f"A-{suffix[:20]}",
        asset_name=name or f"Asset {suffix[:8]}",
        asset_category=category,
        brand="Test",
        model="Model",
        serial_number=f"S-{suffix}",
        purchase_date=warranty - timedelta(days=365),
        purchase_price=Decimal(price),
        warranty_expiry_date=warranty,
        asset_status=status,
        assigned_employee_id=employee_id,
    )
    db.add(asset)
    db.commit()
    db.refresh(asset)
    return asset


def add_subscription(
    db,
    name=None,
    status="Active",
    cost="100.00",
    cycle="Monthly",
    category="Security",
    provider="Test Provider",
    total=10,
    used=4,
    renewal=None,
    start=None,
):
    subscription = Subscription(
        subscription_name=name or f"Subscription {uuid4().hex[:8]}",
        service_provider=provider,
        subscription_category=category,
        subscription_cost=Decimal(cost),
        billing_cycle=cycle,
        subscription_start_date=start or today_ist() - timedelta(days=60),
        next_renewal_date=renewal or today_ist() + timedelta(days=10),
        total_licenses=total,
        used_licenses=used,
        subscription_status=status,
        auto_renewal=False,
    )
    db.add(subscription)
    db.commit()
    db.refresh(subscription)
    return subscription
