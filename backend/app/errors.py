from typing import Any

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from sqlalchemy.exc import IntegrityError
from starlette.exceptions import HTTPException as StarletteHTTPException


def success_envelope(data: Any) -> dict[str, Any]:
    return {"success": True, "data": data}


def error_response(
    status_code: int,
    code: str,
    message: str,
    fields: dict[str, str] | None = None,
) -> JSONResponse:
    return JSONResponse(
        status_code=status_code,
        content={
            "success": False,
            "error": {"code": code, "message": message, "fields": fields or {}},
        },
    )


def register_error_handlers(app: FastAPI) -> None:
    @app.exception_handler(RequestValidationError)
    async def validation_error_handler(request: Request, exc: RequestValidationError):
        fields = {}
        for error in exc.errors():
            path = ".".join(
                str(part)
                for part in error["loc"]
                if part not in {"body", "query", "path"}
            )
            fields[path or "request"] = error["msg"]
        return error_response(
            422, "VALIDATION_ERROR", "The request contains invalid values.", fields
        )

    @app.exception_handler(StarletteHTTPException)
    async def http_error_handler(request: Request, exc: StarletteHTTPException):
        detail = exc.detail
        code = {404: "NOT_FOUND", 409: "CONFLICT", 422: "VALIDATION_ERROR"}.get(
            exc.status_code, "HTTP_ERROR"
        )
        if isinstance(detail, dict):
            return error_response(
                exc.status_code,
                detail.get("code", code),
                detail.get("message", "The request could not be completed."),
                detail.get("fields"),
            )
        return error_response(exc.status_code, code, str(detail))

    @app.exception_handler(IntegrityError)
    async def integrity_error_handler(request: Request, exc: IntegrityError):
        sqlstate = getattr(exc.orig, "sqlstate", None)
        if sqlstate == "23505":
            return error_response(
                409, "DUPLICATE", "A record with the same unique value already exists."
            )
        return error_response(
            409, "CONFLICT", "The change conflicts with the current database state."
        )
