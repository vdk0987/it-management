from datetime import date, datetime
from decimal import Decimal, ROUND_HALF_UP
from typing import Any, Literal

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    ValidationInfo,
    computed_field,
    field_serializer,
    field_validator,
)

from app.business import (
    annual_equivalent,
    license_utilization,
    low_utilization,
    money_output,
    monthly_equivalent,
    unused_license_cost,
    unused_licenses,
)


SubscriptionCategory = Literal[
    "Productivity Software",
    "Cloud Infrastructure",
    "Artificial Intelligence",
    "Developer Tools",
    "Security",
    "Domain and Hosting",
    "Communication",
    "Other",
]
BillingCycle = Literal["Monthly", "Quarterly", "Half-Yearly", "Yearly"]
SubscriptionStatus = Literal["Active", "Expired", "Cancelled"]


class SubscriptionInput(BaseModel):
    @field_validator(
        "subscription_name",
        "service_provider",
        "subscription_category",
        "billing_cycle",
        "subscription_status",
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


class SubscriptionCreate(SubscriptionInput):
    model_config = ConfigDict(extra="forbid")

    subscription_name: str = Field(max_length=120)
    service_provider: str = Field(max_length=120)
    subscription_category: SubscriptionCategory
    subscription_cost: Decimal = Field(gt=0, max_digits=12, decimal_places=2)
    billing_cycle: BillingCycle
    subscription_start_date: date
    next_renewal_date: date
    total_licenses: int = Field(gt=0)
    used_licenses: int = Field(default=0, ge=0)
    subscription_status: SubscriptionStatus = "Active"
    auto_renewal: bool = False
    notes: str | None = None


class SubscriptionPatch(SubscriptionInput):
    model_config = ConfigDict(extra="forbid")

    subscription_name: str | None = Field(default=None, max_length=120)
    service_provider: str | None = Field(default=None, max_length=120)
    subscription_category: SubscriptionCategory | None = None
    subscription_cost: Decimal | None = Field(
        default=None, gt=0, max_digits=12, decimal_places=2
    )
    billing_cycle: BillingCycle | None = None
    subscription_start_date: date | None = None
    next_renewal_date: date | None = None
    total_licenses: int | None = Field(default=None, gt=0)
    used_licenses: int | None = Field(default=None, ge=0)
    subscription_status: SubscriptionStatus | None = None
    auto_renewal: bool | None = None
    notes: str | None = None

    @field_validator(
        "subscription_name",
        "service_provider",
        "subscription_category",
        "subscription_cost",
        "billing_cycle",
        "subscription_start_date",
        "next_renewal_date",
        "total_licenses",
        "used_licenses",
        "subscription_status",
        "auto_renewal",
        mode="before",
    )
    @classmethod
    def reject_null_values(cls, value: Any) -> Any:
        if value is None:
            raise ValueError("This field cannot be null.")
        return value


class SubscriptionRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    subscription_name: str
    service_provider: str
    subscription_category: SubscriptionCategory
    subscription_cost: Decimal
    billing_cycle: BillingCycle
    subscription_start_date: date
    next_renewal_date: date
    total_licenses: int
    used_licenses: int
    subscription_status: SubscriptionStatus
    auto_renewal: bool
    notes: str | None
    created_at: datetime
    updated_at: datetime

    @computed_field
    @property
    def monthly_equivalent(self) -> Decimal:
        return monthly_equivalent(self.subscription_cost, self.billing_cycle)

    @computed_field
    @property
    def annual_equivalent(self) -> Decimal:
        return annual_equivalent(self.subscription_cost, self.billing_cycle)

    @computed_field
    @property
    def license_utilization(self) -> Decimal:
        return license_utilization(self.total_licenses, self.used_licenses)

    @computed_field
    @property
    def unused_licenses(self) -> int:
        return unused_licenses(self.total_licenses, self.used_licenses)

    @computed_field
    @property
    def unused_license_cost(self) -> Decimal:
        return unused_license_cost(
            self.subscription_cost,
            self.billing_cycle,
            self.total_licenses,
            self.used_licenses,
        )

    @computed_field
    @property
    def low_utilization(self) -> bool:
        return low_utilization(self.total_licenses, self.used_licenses)

    @field_serializer(
        "subscription_cost",
        "monthly_equivalent",
        "annual_equivalent",
        "unused_license_cost",
    )
    def serialize_money(self, value: Decimal) -> str:
        return money_output(value)

    @field_serializer("license_utilization")
    def serialize_utilization(self, value: Decimal) -> float:
        rounded = value.quantize(Decimal("0.1"), rounding=ROUND_HALF_UP)
        return float(rounded)
