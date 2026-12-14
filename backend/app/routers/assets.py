from datetime import date
from typing import Annotated, Any, Literal

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BeforeValidator
from sqlalchemy import or_, select
from sqlalchemy.orm import Session, selectinload

from app.database import get_db
from app.errors import success_envelope
from app.models import Asset, Employee
from app.schemas.asset import (
    AssetAssign,
    AssetCategory,
    AssetCreate,
    AssetPatch,
    AssetRead,
    AssetStatus,
)


router = APIRouter(prefix="/assets", tags=["assets"])
Database = Annotated[Session, Depends(get_db)]
AssetStatusFilter = Annotated[AssetStatus, BeforeValidator(str.strip)]
AssetCategoryFilter = Annotated[AssetCategory, BeforeValidator(str.strip)]
SortField = Literal["purchase_price", "purchase_date"]
SortFieldFilter = Annotated[SortField, BeforeValidator(str.strip)]
SortOrder = Literal["asc", "desc"]
SortOrderFilter = Annotated[SortOrder, BeforeValidator(str.strip)]


def asset_data(asset: Asset) -> dict[str, Any]:
    return AssetRead.model_validate(asset).model_dump(mode="json")


def validate_date_range(purchase_date: date, warranty_expiry_date: date) -> None:
    if warranty_expiry_date < purchase_date:
        raise HTTPException(
            status_code=422,
            detail={
                "code": "VALIDATION_ERROR",
                "message": "Warranty expiry date cannot precede purchase date.",
                "fields": {
                    "warranty_expiry_date": "Must be on or after purchase_date."
                },
            },
        )


@router.get("")
def list_assets(
    db: Database,
    status_filter: Annotated[AssetStatusFilter | None, Query(alias="status")] = None,
    category: AssetCategoryFilter | None = None,
    assigned_employee_id: int | None = None,
    search: str | None = None,
    sort_by: SortFieldFilter | None = None,
    order: SortOrderFilter = "desc",
) -> dict[str, Any]:
    statement = select(Asset).options(selectinload(Asset.assigned_employee))
    if status_filter is not None:
        statement = statement.where(Asset.asset_status == status_filter)
    if category is not None:
        statement = statement.where(Asset.asset_category == category)
    if assigned_employee_id is not None:
        statement = statement.where(Asset.assigned_employee_id == assigned_employee_id)
    if search and search.strip():
        term = f"%{search.strip()}%"
        statement = statement.where(
            or_(
                Asset.asset_name.ilike(term),
                Asset.asset_code.ilike(term),
                Asset.serial_number.ilike(term),
            )
        )
    if sort_by is None:
        statement = statement.order_by(Asset.id.desc())
    else:
        sort_column = getattr(Asset, sort_by)
        direction = sort_column.asc if order == "asc" else sort_column.desc
        statement = statement.order_by(direction(), Asset.id.desc())
    assets = db.scalars(statement).all()
    return success_envelope([asset_data(asset) for asset in assets])


@router.get("/{asset_id}")
def get_asset(asset_id: int, db: Database) -> dict[str, Any]:
    statement = (
        select(Asset)
        .options(selectinload(Asset.assigned_employee))
        .where(Asset.id == asset_id)
    )
    asset = db.scalar(statement)
    if asset is None:
        raise HTTPException(status_code=404, detail="Asset not found.")
    return success_envelope(asset_data(asset))


@router.post("", status_code=status.HTTP_201_CREATED)
def create_asset(payload: AssetCreate, db: Database) -> dict[str, Any]:
    validate_date_range(payload.purchase_date, payload.warranty_expiry_date)
    asset = Asset(
        **payload.model_dump(),
        asset_status="Available",
        assigned_employee_id=None,
    )
    db.add(asset)
    db.commit()
    db.refresh(asset)
    return success_envelope(asset_data(asset))


@router.patch("/{asset_id}")
def update_asset(
    asset_id: int, payload: AssetPatch, db: Database
) -> dict[str, Any]:
    asset = db.get(Asset, asset_id)
    if asset is None:
        raise HTTPException(status_code=404, detail="Asset not found.")
    changes = payload.model_dump(exclude_unset=True)
    requested_status = changes.get("asset_status")
    if requested_status == "Assigned":
        raise HTTPException(
            status_code=409,
            detail="Use the assign endpoint to assign an asset.",
        )
    if asset.asset_status == "Assigned" and requested_status is not None:
        raise HTTPException(status_code=409, detail="Unassign the asset first.")
    validate_date_range(
        changes.get("purchase_date", asset.purchase_date),
        changes.get("warranty_expiry_date", asset.warranty_expiry_date),
    )
    for field, value in changes.items():
        setattr(asset, field, value)
    db.commit()
    db.refresh(asset)
    return success_envelope(asset_data(asset))


@router.post("/{asset_id}/assign")
def assign_asset(
    asset_id: int, payload: AssetAssign, db: Database
) -> dict[str, Any]:
    statement = select(Asset).where(Asset.id == asset_id).with_for_update()
    asset = db.scalar(statement)
    if asset is None:
        raise HTTPException(status_code=404, detail="Asset not found.")
    employee = db.get(Employee, payload.employee_id)
    if employee is None:
        raise HTTPException(status_code=404, detail="Employee not found.")
    if asset.asset_status != "Available":
        raise HTTPException(status_code=409, detail="Asset is not Available.")
    if employee.employment_status != "Active":
        raise HTTPException(status_code=409, detail="Employee is Inactive.")
    asset.asset_status = "Assigned"
    asset.assigned_employee = employee
    db.commit()
    db.refresh(asset)
    return success_envelope(asset_data(asset))


@router.post("/{asset_id}/unassign")
def unassign_asset(asset_id: int, db: Database) -> dict[str, Any]:
    statement = select(Asset).where(Asset.id == asset_id).with_for_update()
    asset = db.scalar(statement)
    if asset is None:
        raise HTTPException(status_code=404, detail="Asset not found.")
    if asset.asset_status != "Assigned":
        raise HTTPException(status_code=409, detail="Asset is not Assigned.")
    asset.asset_status = "Available"
    asset.assigned_employee = None
    db.commit()
    db.refresh(asset)
    return success_envelope(asset_data(asset))
