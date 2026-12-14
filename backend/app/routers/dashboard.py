from collections import defaultdict
from datetime import timedelta
from decimal import Decimal
from typing import Annotated, Any

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.business import (
    annual_equivalent,
    monthly_equivalent,
    money_output,
    today_ist,
    unused_license_cost,
)
from app.database import get_db
from app.errors import success_envelope
from app.models import Asset, Subscription
from app.schemas.asset import AssetRead
from app.schemas.subscription import SubscriptionRead


router = APIRouter(prefix="/dashboard", tags=["dashboard"])
Database = Annotated[Session, Depends(get_db)]


def serialized(model: type[BaseModel], record: Any) -> dict[str, Any]:
    return model.model_validate(record).model_dump(mode="json")


@router.get("/summary")
def summary(db: Database) -> dict[str, Any]:
    assets = db.scalars(select(Asset)).all()
    subscriptions = db.scalars(select(Subscription)).all()
    active = [
        subscription
        for subscription in subscriptions
        if subscription.subscription_status == "Active"
    ]
    today = today_ist()
    in_thirty_days = today + timedelta(days=30)
    monthly = sum(
        (
            monthly_equivalent(item.subscription_cost, item.billing_cycle)
            for item in active
        ),
        Decimal(0),
    )
    annual = sum(
        (
            annual_equivalent(item.subscription_cost, item.billing_cycle)
            for item in active
        ),
        Decimal(0),
    )
    unused_cost = sum(
        (
            unused_license_cost(
                item.subscription_cost,
                item.billing_cycle,
                item.total_licenses,
                item.used_licenses,
            )
            for item in active
        ),
        Decimal(0),
    )
    total_purchase_value = sum(
        (asset.purchase_price for asset in assets), Decimal(0)
    )
    return success_envelope(
        {
            "total_assets": len(assets),
            "assigned_assets": sum(asset.asset_status == "Assigned" for asset in assets),
            "available_assets": sum(asset.asset_status == "Available" for asset in assets),
            "maintenance_assets": sum(
                asset.asset_status == "Under Maintenance" for asset in assets
            ),
            "total_purchase_value": money_output(total_purchase_value),
            "active_subscriptions": len(active),
            "monthly_expense": money_output(monthly),
            "annual_expense": money_output(annual),
            "renewals_next_30_days": sum(
                today <= item.next_renewal_date <= in_thirty_days for item in active
            ),
            "warranties_expiring_30_days": sum(
                asset.asset_status != "Retired"
                and today <= asset.warranty_expiry_date <= in_thirty_days
                for asset in assets
            ),
            "unused_licenses": sum(
                item.total_licenses - item.used_licenses for item in active
            ),
            "unused_license_cost": money_output(unused_cost),
        }
    )


@router.get("/expenses")
def expenses(db: Database) -> dict[str, Any]:
    subscriptions = db.scalars(
        select(Subscription).where(Subscription.subscription_status == "Active")
    ).all()
    by_category: defaultdict[str, Decimal] = defaultdict(Decimal)
    by_provider: defaultdict[str, Decimal] = defaultdict(Decimal)
    monthly_total = Decimal(0)
    annual_total = Decimal(0)
    for subscription in subscriptions:
        monthly = monthly_equivalent(
            subscription.subscription_cost, subscription.billing_cycle
        )
        monthly_total += monthly
        annual_total += annual_equivalent(
            subscription.subscription_cost, subscription.billing_cycle
        )
        by_category[subscription.subscription_category] += monthly
        by_provider[subscription.service_provider] += monthly
    return success_envelope(
        {
            "by_category": [
                {"name": name, "monthly": money_output(value)}
                for name, value in sorted(by_category.items())
            ],
            "by_provider": [
                {"name": name, "monthly": money_output(value)}
                for name, value in sorted(by_provider.items())
            ],
            "monthly_total": money_output(monthly_total),
            "annual_total": money_output(annual_total),
        }
    )


@router.get("/upcoming-renewals")
def upcoming_renewals(db: Database) -> dict[str, Any]:
    today = today_ist()
    end_date = today + timedelta(days=30)
    statement = (
        select(Subscription)
        .where(
            Subscription.subscription_status == "Active",
            Subscription.next_renewal_date >= today,
            Subscription.next_renewal_date <= end_date,
        )
        .order_by(Subscription.next_renewal_date, Subscription.id)
    )
    subscriptions = db.scalars(statement).all()
    return success_envelope(
        [serialized(SubscriptionRead, item) for item in subscriptions]
    )


@router.get("/warranty-expiring")
def warranty_expiring(db: Database) -> dict[str, Any]:
    today = today_ist()
    end_date = today + timedelta(days=30)
    statement = (
        select(Asset)
        .options(selectinload(Asset.assigned_employee))
        .where(
            Asset.asset_status != "Retired",
            Asset.warranty_expiry_date >= today,
            Asset.warranty_expiry_date <= end_date,
        )
        .order_by(Asset.warranty_expiry_date, Asset.id)
    )
    assets = db.scalars(statement).all()
    return success_envelope([serialized(AssetRead, item) for item in assets])


@router.get("/asset-distribution")
def asset_distribution(db: Database) -> dict[str, Any]:
    assets = db.scalars(select(Asset)).all()
    categories: defaultdict[str, int] = defaultdict(int)
    statuses: defaultdict[str, int] = defaultdict(int)
    for asset in assets:
        categories[asset.asset_category] += 1
        statuses[asset.asset_status] += 1
    return success_envelope(
        {
            "by_category": [
                {"name": name, "count": count}
                for name, count in sorted(categories.items())
            ],
            "by_status": [
                {"name": name, "count": count}
                for name, count in sorted(statuses.items())
            ],
        }
    )
