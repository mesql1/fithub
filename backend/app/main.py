from collections.abc import Awaitable, Callable
from typing import Literal
from uuid import UUID, uuid4

from fastapi import FastAPI, HTTPException, Request, Response
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from sqlalchemy.exc import OperationalError

from app.core.config import APP_NAME
from app.modules.identity.router import router

app = FastAPI(title=f"{APP_NAME} API")


class ApiError(BaseModel):
    code: str
    message: str
    details: list[dict[str, str | int]]
    request_id: UUID


app.include_router(
    router,
    responses={code: {"model": ApiError} for code in (401, 403, 404, 409, 422, 503)},
)


@app.middleware("http")
async def private_cache(
    request: Request, call_next: Callable[[Request], Awaitable[Response]]
) -> Response:
    response = await call_next(request)
    if request.url.path.startswith("/api/"):
        response.headers["Cache-Control"] = "no-store"
    return response


@app.exception_handler(HTTPException)
async def api_error(request: Request, exc: HTTPException) -> JSONResponse:
    return JSONResponse(
        {
            "code": exc.detail,
            "message": "Não foi possível concluir a solicitação.",
            "details": [],
            "request_id": str(uuid4()),
        },
        status_code=exc.status_code,
        headers=exc.headers,
    )


@app.exception_handler(RequestValidationError)
async def invalid_input(request: Request, exc: RequestValidationError) -> JSONResponse:
    return JSONResponse(
        {
            "code": "INVALID_FIELD",
            "message": "Confira os campos informados.",
            "details": [{"field": e["loc"][-1]} for e in exc.errors() if e["loc"]],
            "request_id": str(uuid4()),
        },
        status_code=422,
    )


@app.exception_handler(OperationalError)
async def database_unavailable(request: Request, exc: OperationalError) -> JSONResponse:
    return await api_error(request, HTTPException(503, "DATABASE_UNAVAILABLE"))


class HealthResponse(BaseModel):
    status: Literal["ok"]


@app.get("/health")
def health() -> HealthResponse:
    return HealthResponse(status="ok")
