import os
from collections.abc import Iterator
from functools import lru_cache

from fastapi import HTTPException
from sqlalchemy import Engine, create_engine
from sqlalchemy.orm import Session


@lru_cache(maxsize=1)
def engine() -> Engine:
    url = os.getenv("DATABASE_URL")
    if not url:
        raise HTTPException(503, "DATABASE_UNAVAILABLE")
    return create_engine(url, pool_pre_ping=True, hide_parameters=True)


def database() -> Iterator[Session]:
    with Session(engine(), expire_on_commit=False) as session:
        yield session
