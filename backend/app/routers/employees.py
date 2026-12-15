from typing import Annotated, Any

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.database import get_db
from app.errors import success_envelope
from app.models import Employee
from app.schemas.employee import (
    EmployeeCreate,
    EmployeeDetail,
    EmployeePatch,
    EmployeeRead,
    EmployeeStatus,
)


router = APIRouter(prefix="/employees", tags=["employees"])
Database = Annotated[Session, Depends(get_db)]


@router.get("")
def list_employees(
    db: Database,
    department: Annotated[str | None, Query()] = None,
    status_filter: Annotated[EmployeeStatus | None, Query(alias="status")] = None,
) -> dict[str, Any]:
    statement = select(Employee).order_by(Employee.id)
    department_query = department.strip() if department else ""
    if department_query:
        statement = statement.where(
            Employee.department.ilike(f"%{department_query}%")
        )
    if status_filter is not None:
        statement = statement.where(Employee.employment_status == status_filter)
    employees = db.scalars(statement).all()
    data = [
        EmployeeRead.model_validate(employee).model_dump(mode="json")
        for employee in employees
    ]
    return success_envelope(data)


@router.get("/{employee_id}")
def get_employee(employee_id: int, db: Database) -> dict[str, Any]:
    statement = (
        select(Employee)
        .options(selectinload(Employee.assets))
        .where(Employee.id == employee_id)
    )
    employee = db.scalar(statement)
    if employee is None:
        raise HTTPException(status_code=404, detail="Employee not found.")
    data = EmployeeDetail.model_validate(employee).model_dump(mode="json")
    return success_envelope(data)


@router.post("", status_code=status.HTTP_201_CREATED)
def create_employee(payload: EmployeeCreate, db: Database) -> dict[str, Any]:
    employee = Employee(**payload.model_dump())
    db.add(employee)
    db.commit()
    db.refresh(employee)
    data = EmployeeRead.model_validate(employee).model_dump(mode="json")
    return success_envelope(data)


@router.patch("/{employee_id}")
def update_employee(
    employee_id: int, payload: EmployeePatch, db: Database
) -> dict[str, Any]:
    employee = db.get(Employee, employee_id)
    if employee is None:
        raise HTTPException(status_code=404, detail="Employee not found.")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(employee, field, value)
    db.commit()
    db.refresh(employee)
    data = EmployeeRead.model_validate(employee).model_dump(mode="json")
    return success_envelope(data)
