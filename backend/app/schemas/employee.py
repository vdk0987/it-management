from datetime import date, datetime
from decimal import Decimal
from typing import Any, Literal

from pydantic import (
    BaseModel,
    ConfigDict,
    EmailStr,
    Field,
    ValidationInfo,
    field_serializer,
    field_validator,
)


EmployeeStatus = Literal["Active", "Inactive"]


class EmployeeInput(BaseModel):
    model_config = ConfigDict(extra="forbid")

    @field_validator(
        "employee_id", "employee_name", "email", "department",
        mode="before", check_fields=False
    )
    @classmethod
    def clean_required_strings(
        cls, value: Any, info: ValidationInfo
    ) -> Any:
        if value is None:
            raise ValueError("This field cannot be null.")
        if not isinstance(value, str):
            raise ValueError("A string is required.")
        value = value.strip()
        if not value:
            raise ValueError("This field cannot be empty.")
        return value.lower() if info.field_name == "email" else value

    @field_validator("employment_status", mode="before", check_fields=False)
    @classmethod
    def clean_status(cls, value: Any) -> Any:
        if value is None:
            raise ValueError("This field cannot be null.")
        return value.strip() if isinstance(value, str) else value


class EmployeeCreate(EmployeeInput):
    employee_id: str = Field(max_length=30)
    employee_name: str = Field(max_length=120)
    email: EmailStr = Field(max_length=255)
    department: str = Field(max_length=80)
    employment_status: EmployeeStatus = "Active"


class EmployeePatch(EmployeeInput):
    employee_id: str | None = Field(default=None, max_length=30)
    employee_name: str | None = Field(default=None, max_length=120)
    email: EmailStr | None = Field(default=None, max_length=255)
    department: str | None = Field(default=None, max_length=80)
    employment_status: EmployeeStatus | None = None


class EmployeeRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    employee_id: str
    employee_name: str
    email: EmailStr
    department: str
    employment_status: EmployeeStatus
    created_at: datetime
    updated_at: datetime


class AssignedAssetRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    asset_code: str
    asset_name: str
    asset_category: str
    brand: str
    model: str
    serial_number: str
    purchase_date: date
    purchase_price: Decimal
    warranty_expiry_date: date
    asset_status: str
    assigned_employee_id: int
    notes: str | None
    created_at: datetime
    updated_at: datetime

    @field_serializer("purchase_price")
    def format_purchase_price(self, value: Decimal) -> str:
        return f"{value:.2f}"


class EmployeeDetail(EmployeeRead):
    assets: list[AssignedAssetRead]
