from fastapi import Request
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
import uuid
from datetime import datetime


# --- Кастомные исключения (для будущего расширения) ---

class AppException(Exception):
    """Базовый класс для всех бизнес-исключений приложения."""

    def __init__(self, code: str, message: str, status_code: int = 500, details: dict | None = None):
        self.code = code
        self.message = message
        self.status_code = status_code
        self.details = details
        super().__init__(message)


class NotFoundError(AppException):
    def __init__(self, entity: str, identifier: str):
        super().__init__(
            code="NOT_FOUND",
            message=f"{entity} не найден",
            status_code=404,
            details={"entity": entity, "identifier": identifier}
        )


class ForbiddenError(AppException):
    def __init__(self, message: str = "Доступ запрещен"):
        super().__init__(code="FORBIDDEN", message=message, status_code=403)


# --- Хендлеры ---

def _build_error_response(status_code: int, code: str, message: str, details=None):
    """Унифицированный формат ошибки согласно ТЗ."""
    return JSONResponse(
        status_code=status_code,
        content={
            "success": False,
            "error": {
                "code": code,
                "message": message,
                "details": details
            },
            "meta": {
                "request_id": str(uuid.uuid4()),
                "timestamp": datetime.utcnow().isoformat()
            }
        }
    )


async def app_exception_handler(request: Request, exc: AppException):
    """Обработчик кастомных бизнес-исключений."""
    return _build_error_response(exc.status_code, exc.code, exc.message, exc.details)


async def validation_exception_handler(request: Request, exc: RequestValidationError):
    """Обработчик ошибок валидации Pydantic/FastAPI."""
    errors = []
    for error in exc.errors():
        errors.append({
            "field": ".".join(str(loc) for loc in error["loc"] if loc != "body"),
            "message": error["msg"],
            "type": error["type"]
        })

    return _build_error_response(
        status_code=422,
        code="VALIDATION_ERROR",
        message="Ошибка валидации входных данных",
        details={"fields": errors}
    )


async def generic_exception_handler(request: Request, exc: Exception):
    """Фолбэк для всех необработанных исключений."""
    # В продакшене здесь должен быть logger.error(...)
    print(f"[UNHANDLED ERROR] {exc}")
    return _build_error_response(
        status_code=500,
        code="INTERNAL_ERROR",
        message="Внутренняя ошибка сервера"
    )