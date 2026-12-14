from datetime import date, datetime
from decimal import Decimal

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    Date,
    DateTime,
    ForeignKey,
    Index,
    Numeric,
    String,
    Text,
    func,
    text,
)
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship


class Base(DeclarativeBase):
    pass


class Employee(Base):
    __tablename__ = "employees"
    __table_args__ = (
        CheckConstraint(
            "employment_status IN ('Active','Inactive')",
            name="employees_employment_status_check",
        ),
        Index("ix_emp_department", "department"),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    employee_id: Mapped[str] = mapped_column(String(30), unique=True)
    employee_name: Mapped[str] = mapped_column(String(120))
    email: Mapped[str] = mapped_column(String(255), unique=True)
    department: Mapped[str] = mapped_column(String(80))
    employment_status: Mapped[str] = mapped_column(
        String(10), server_default=text("'Active'")
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )
    assets: Mapped[list["Asset"]] = relationship(back_populates="assigned_employee")


class Asset(Base):
    __tablename__ = "assets"
    __table_args__ = (
        CheckConstraint(
            "asset_category IN ('Laptop','Desktop','Mobile Phone','Monitor',"
            "'Networking Equipment','Accessories','Other')",
            name="assets_asset_category_check",
        ),
        CheckConstraint("purchase_price > 0", name="assets_purchase_price_check"),
        CheckConstraint(
            "asset_status IN ('Available','Assigned','Under Maintenance','Retired')",
            name="assets_asset_status_check",
        ),
        CheckConstraint(
            "warranty_expiry_date >= purchase_date",
            name="assets_warranty_expiry_date_check",
        ),
        CheckConstraint(
            "(asset_status = 'Assigned') = (assigned_employee_id IS NOT NULL)",
            name="assets_check",
        ),
        Index("ix_assets_status", "asset_status"),
        Index("ix_assets_category", "asset_category"),
        Index("ix_assets_employee", "assigned_employee_id"),
        Index("ix_assets_warranty", "warranty_expiry_date"),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    asset_code: Mapped[str] = mapped_column(String(30), unique=True)
    asset_name: Mapped[str] = mapped_column(String(120))
    asset_category: Mapped[str] = mapped_column(String(30))
    brand: Mapped[str] = mapped_column(String(80))
    model: Mapped[str] = mapped_column(String(80))
    serial_number: Mapped[str] = mapped_column(String(80), unique=True)
    purchase_date: Mapped[date] = mapped_column(Date)
    purchase_price: Mapped[Decimal] = mapped_column(Numeric(12, 2))
    warranty_expiry_date: Mapped[date] = mapped_column(Date)
    asset_status: Mapped[str] = mapped_column(
        String(20), server_default=text("'Available'")
    )
    assigned_employee_id: Mapped[int | None] = mapped_column(
        ForeignKey("employees.id", ondelete="RESTRICT")
    )
    notes: Mapped[str | None] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )
    assigned_employee: Mapped[Employee | None] = relationship(back_populates="assets")


class Subscription(Base):
    __tablename__ = "subscriptions"
    __table_args__ = (
        CheckConstraint(
            "subscription_category IN ('Productivity Software','Cloud Infrastructure',"
            "'Artificial Intelligence','Developer Tools','Security',"
            "'Domain and Hosting','Communication','Other')",
            name="subscriptions_subscription_category_check",
        ),
        CheckConstraint(
            "subscription_cost > 0", name="subscriptions_subscription_cost_check"
        ),
        CheckConstraint(
            "billing_cycle IN ('Monthly','Quarterly','Half-Yearly','Yearly')",
            name="subscriptions_billing_cycle_check",
        ),
        CheckConstraint(
            "total_licenses > 0", name="subscriptions_total_licenses_check"
        ),
        CheckConstraint(
            "used_licenses >= 0", name="subscriptions_used_licenses_check"
        ),
        CheckConstraint(
            "subscription_status IN ('Active','Expired','Cancelled')",
            name="subscriptions_subscription_status_check",
        ),
        CheckConstraint(
            "used_licenses <= total_licenses",
            name="subscriptions_check",
        ),
        CheckConstraint(
            "next_renewal_date >= subscription_start_date",
            name="subscriptions_next_renewal_date_check",
        ),
        Index("ix_subs_status_renewal", "subscription_status", "next_renewal_date"),
        Index("ix_subs_cycle", "billing_cycle"),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    subscription_name: Mapped[str] = mapped_column(String(120))
    service_provider: Mapped[str] = mapped_column(String(120))
    subscription_category: Mapped[str] = mapped_column(String(40))
    subscription_cost: Mapped[Decimal] = mapped_column(Numeric(12, 2))
    billing_cycle: Mapped[str] = mapped_column(String(12))
    subscription_start_date: Mapped[date] = mapped_column(Date)
    next_renewal_date: Mapped[date] = mapped_column(Date)
    total_licenses: Mapped[int]
    used_licenses: Mapped[int] = mapped_column(server_default=text("0"))
    subscription_status: Mapped[str] = mapped_column(
        String(10), server_default=text("'Active'")
    )
    auto_renewal: Mapped[bool] = mapped_column(Boolean, server_default=text("false"))
    notes: Mapped[str | None] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )
