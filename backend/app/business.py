from datetime import date, datetime
from decimal import Decimal, ROUND_HALF_UP
from zoneinfo import ZoneInfo

from dateutil.relativedelta import relativedelta


MONTHS_PER_CYCLE = {
    "Monthly": 1,
    "Quarterly": 3,
    "Half-Yearly": 6,
    "Yearly": 12,
}


def today_ist() -> date:
    return datetime.now(ZoneInfo("Asia/Kolkata")).date()


def months_in_cycle(billing_cycle: str) -> int:
    try:
        return MONTHS_PER_CYCLE[billing_cycle]
    except KeyError as exc:
        raise ValueError(f"Unknown billing cycle: {billing_cycle}") from exc


def monthly_equivalent(cost: Decimal, billing_cycle: str) -> Decimal:
    return cost / Decimal(months_in_cycle(billing_cycle))


def annual_equivalent(cost: Decimal, billing_cycle: str) -> Decimal:
    return cost * Decimal(12) / Decimal(months_in_cycle(billing_cycle))


def advance_renewal_date(renewal_date: date, billing_cycle: str) -> date:
    return renewal_date + relativedelta(months=months_in_cycle(billing_cycle))


def unused_licenses(total_licenses: int, used_licenses: int) -> int:
    if total_licenses <= 0 or used_licenses < 0 or used_licenses > total_licenses:
        raise ValueError("License counts are outside their valid range.")
    return total_licenses - used_licenses


def license_utilization(total_licenses: int, used_licenses: int) -> Decimal:
    unused_licenses(total_licenses, used_licenses)
    return Decimal(used_licenses) * Decimal(100) / Decimal(total_licenses)


def low_utilization(total_licenses: int, used_licenses: int) -> bool:
    return license_utilization(total_licenses, used_licenses) < Decimal(50)


def unused_license_cost(
    cost: Decimal,
    billing_cycle: str,
    total_licenses: int,
    used_licenses: int,
) -> Decimal:
    unused = unused_licenses(total_licenses, used_licenses)
    return monthly_equivalent(cost, billing_cycle) * Decimal(unused) / Decimal(
        total_licenses
    )


def money_output(amount: Decimal) -> str:
    return str(amount.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP))
