from datetime import date, datetime
from decimal import Decimal
from typing import Any, Literal

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    ValidationInfo,
    field_serializer,
    field_validator,
)


AssetCategory = Literal[
    "Laptop",
    "Desktop",
    "Mobile Phone",
    "Monitor",
    "Networking Equipment",
    "Accessories",
    "Other",
]
AssetStatus = Literal["Available", "Assigned", "Under Maintenance", "Retired"]


class AssetInput(BaseModel):
    @field_validator(
        "asset_code",
        "asset_name",
        "asset_category",
        "brand",
        "model",
        "serial_number",
        "asset_status",
        mode="before",
        check_fields=False,
    )
    @classmethod
    def clean_required_strings(cls, value: Any, info: ValidationInfo) -> str:
        if value is None:
            raise ValueError("This field cannot be null.")
        if not isinstance(value, str):
            raise ValueError("A string is required.")
        value = value.strip()
        if not value:
            raise ValueError("This field cannot be empty.")
        return value

    @field_validator("notes", mode="before", check_fields=False)
    @classmethod
    def clean_notes(cls, value: Any) -> str | None:
        if value is None:
            return None
        if not isinstance(value, str):
            raise ValueError("A string or null is required.")
        return value.strip()


class AssetCreate(AssetInput):
    model_config = ConfigDict(extra="ignore")

    asset_code: str = Field(max_length=30)
    asset_name: str = Field(max_length=120)
    asset_category: AssetCategory
    brand: str = Field(max_length=80)
    model: str = Field(max_length=80)
    serial_number: str = Field(max_length=80)
    purchase_date: date
    purchase_price: Decimal = Field(gt=0, max_digits=12, decimal_places=2)
    warranty_expiry_date: date
    notes: str | None = None


class AssetPatch(AssetInput):
    model_config = ConfigDict(extra="forbid")

    asset_code: str | None = Field(default=None, max_length=30)
    asset_name: str | None = Field(default=None, max_length=120)
    asset_category: AssetCategory | None = None
    brand: str | None = Field(default=None, max_length=80)
    model: str | None = Field(default=None, max_length=80)
    serial_number: str | None = Field(default=None, max_length=80)
    purchase_date: date | None = None
    purchase_price: Decimal | None = Field(
        default=None, gt=0, max_digits=12, decimal_places=2
    )
    warranty_expiry_date: date | None = None
    asset_status: AssetStatus | None = None
    notes: str | None = None

    @field_validator(
        "asset_code",
        "asset_name",
        "asset_category",
        "brand",
        "model",
        "serial_number",
        "purchase_date",
        "purchase_price",
        "warranty_expiry_date",
        "asset_status",
        mode="before",
    )
    @classmethod
    def reject_null_values(cls, value: Any) -> Any:
        if value is None:
            raise ValueError("This field cannot be null.")
        return value


class AssetAssign(BaseModel):
    model_config = ConfigDict(extra="forbid")

    employee_id: int = Field(gt=0)


class AssignedEmployeeRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    employee_id: str
    employee_name: str


class AssetRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    asset_code: str
    asset_name: str
    asset_category: AssetCategory
    brand: str
    model: str
    serial_number: str
    purchase_date: date
    purchase_price: Decimal
    warranty_expiry_date: date
    asset_status: AssetStatus
    assigned_employee_id: int | None
    notes: str | None
    created_at: datetime
    updated_at: datetime
    assigned_employee: AssignedEmployeeRead | None

    @field_serializer("purchase_price")
    def format_purchase_price(self, value: Decimal) -> str:
        return f"{value:.2f}"
