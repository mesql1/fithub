from typing import Literal

from fastapi import FastAPI
from pydantic import BaseModel

from app.core.config import APP_NAME

app = FastAPI(title=f"{APP_NAME} API")


class HealthResponse(BaseModel):
    status: Literal["ok"]


@app.get("/health")
def health() -> HealthResponse:
    return HealthResponse(status="ok")
