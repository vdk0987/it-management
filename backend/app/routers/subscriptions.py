from datetime import date
from typing import Annotated, Any

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BeforeValidator
from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from app.business import advance_renewal_date
from app.database import get_db
from app.errors import success_envelope
from app.models import Subscription
from app.schemas.subscription import (
    BillingCycle,
    SubscriptionCategory,
    SubscriptionCreate,
    SubscriptionPatch,
    SubscriptionRead,
    SubscriptionStatus,
)


router = APIRouter(prefix="/subscriptions", tags=["subscriptions"])
Database = Annotated[Session, Depends(get_db)]
SubscriptionStatusFilter = Annotated[
    SubscriptionStatus, BeforeValidator(str.strip)
]
SubscriptionCategoryFilter = Annotated[
    SubscriptionCategory, BeforeValidator(str.strip)
]
BillingCycleFilter = Annotated[BillingCycle, BeforeValidator(str.strip)]


def subscription_data(subscription: Subscription) -> dict[str, Any]:
    return SubscriptionRead.model_validate(subscription).model_dump(mode="json")


def validate_merged_record(
    start_date: date,
    renewal_date: date,
    total_licenses: int,
    used_licenses: int,
) -> None:
    fields = {}
    if used_licenses > total_licenses:
        fields["used_licenses"] = "Cannot exceed total_licenses."
    if renewal_date < start_date:
        fields["next_renewal_date"] = (
            "Must be on or after subscription_start_date."
        )
    if fields:
        raise HTTPException(
            status_code=422,
            detail={
                "code": "VALIDATION_ERROR",
                "message": "The subscription values are inconsistent.",
                "fields": fields,
            },
        )


@router.get("")
def list_subscriptions(
    db: Database,
    status_filter: Annotated[
        SubscriptionStatusFilter | None, Query(alias="status")
    ] = None,
    category: SubscriptionCategoryFilter | None = None,
    billing_cycle: BillingCycleFilter | None = None,
    search: str | None = None,
) -> dict[str, Any]:
    statement = select(Subscription).order_by(Subscription.id.desc())
    if status_filter is not None:
        statement = statement.where(
            Subscription.subscription_status == status_filter
        )
    if category is not None:
        statement = statement.where(
            Subscription.subscription_category == category
        )
    if billing_cycle is not None:
        statement = statement.where(Subscription.billing_cycle == billing_cycle)
    if search and search.strip():
        term = f"%{search.strip()}%"
        statement = statement.where(
            or_(
                Subscription.subscription_name.ilike(term),
                Subscription.service_provider.ilike(term),
            )
        )
    records = db.scalars(statement).all()
    return success_envelope([subscription_data(record) for record in records])


@router.get("/{subscription_id}")
def get_subscription(
    subscription_id: int, db: Database
) -> dict[str, Any]:
    subscription = db.get(Subscription, subscription_id)
    if subscription is None:
        raise HTTPException(status_code=404, detail="Subscription not found.")
    return success_envelope(subscription_data(subscription))


@router.post("", status_code=status.HTTP_201_CREATED)
def create_subscription(
    payload: SubscriptionCreate, db: Database
) -> dict[str, Any]:
    validate_merged_record(
        payload.subscription_start_date,
        payload.next_renewal_date,
        payload.total_licenses,
        payload.used_licenses,
    )
    subscription = Subscription(**payload.model_dump())
    db.add(subscription)
    db.commit()
    db.refresh(subscription)
    return success_envelope(subscription_data(subscription))


@router.patch("/{subscription_id}")
def update_subscription(
    subscription_id: int, payload: SubscriptionPatch, db: Database
) -> dict[str, Any]:
    subscription = db.get(Subscription, subscription_id)
    if subscription is None:
        raise HTTPException(status_code=404, detail="Subscription not found.")
    changes = payload.model_dump(exclude_unset=True)
    validate_merged_record(
        changes.get("subscription_start_date", subscription.subscription_start_date),
        changes.get("next_renewal_date", subscription.next_renewal_date),
        changes.get("total_licenses", subscription.total_licenses),
        changes.get("used_licenses", subscription.used_licenses),
    )
    for field, value in changes.items():
        setattr(subscription, field, value)
    db.commit()
    db.refresh(subscription)
    return success_envelope(subscription_data(subscription))


@router.post("/{subscription_id}/renew")
def renew_subscription(
    subscription_id: int, db: Database
) -> dict[str, Any]:
    subscription = db.get(Subscription, subscription_id)
    if subscription is None:
        raise HTTPException(status_code=404, detail="Subscription not found.")
    if subscription.subscription_status != "Active":
        raise HTTPException(
            status_code=409,
            detail="Only Active subscriptions can be renewed.",
        )
    subscription.next_renewal_date = advance_renewal_date(
        subscription.next_renewal_date, subscription.billing_cycle
    )
    db.commit()
    db.refresh(subscription)
    return success_envelope(subscription_data(subscription))
