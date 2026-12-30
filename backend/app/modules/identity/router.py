from hashlib import sha256
from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, Header, HTTPException
from sqlalchemy import select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.auth import Identity, current_identity, logout_identity, unauthorized
from app.core.db import database

from .models import AuthIdentity, RevokedSession, User
from .schemas import Profile, ProfilePatch, Register

router = APIRouter(prefix="/api/v1", tags=["identity"])
Database = Annotated[Session, Depends(database)]


@router.post("/session/logout", status_code=204)
def logout(
    identity: Annotated[Identity, Depends(logout_identity)], db: Database
) -> None:
    db.execute(
        insert(RevokedSession)
        .values(session_id=identity.session_id, client=identity.client)
        .on_conflict_do_nothing()
    )
    db.commit()


def active_session(
    identity: Annotated[Identity, Depends(current_identity)], db: Database
) -> Identity:
    if db.get(RevokedSession, (identity.session_id, identity.client)):
        raise unauthorized()
    return identity


Principal = Annotated[Identity, Depends(active_session)]


def lookup(identity: Identity, db: Session) -> User | None:
    user = db.scalar(
        select(User)
        .join(AuthIdentity)
        .where(
            AuthIdentity.issuer == identity.issuer,
            AuthIdentity.subject == identity.subject,
        )
        .with_for_update()
    )
    if user and user.status != "active":
        raise HTTPException(403, "ACCOUNT_INACTIVE")
    return user


def owner(identity: Principal, db: Database) -> User:
    user = lookup(identity, db)
    if not user:
        raise HTTPException(404, "PROFILE_NOT_FOUND")
    return user


@router.post("/me", response_model=Profile, status_code=201)
def register(
    body: Register,
    identity: Principal,
    db: Database,
    idempotency_key: Annotated[UUID, Header()],
) -> User:
    digest = sha256(body.model_dump_json().encode()).hexdigest()

    def replay() -> User | None:
        existing = lookup(identity, db)
        if existing:
            record = db.scalar(
                select(AuthIdentity).where(
                    AuthIdentity.issuer == identity.issuer,
                    AuthIdentity.subject == identity.subject,
                )
            )
            if not record or record.registration_key != idempotency_key:
                raise HTTPException(409, "PROFILE_EXISTS")
            if record.registration_hash != digest:
                raise HTTPException(409, "KEY_REUSE")
        return existing

    if existing := replay():
        return existing
    user = User(**body.model_dump())
    try:
        db.add(user)
        db.flush()
        db.add(
            AuthIdentity(
                user_id=user.id,
                issuer=identity.issuer,
                subject=identity.subject,
                registration_key=idempotency_key,
                registration_hash=digest,
            )
        )
        db.commit()
    except IntegrityError:
        db.rollback()
        if existing := replay():
            return existing
        raise HTTPException(409, "PROFILE_CONFLICT") from None
    return user


@router.get("/me", response_model=Profile)
def read_profile(user: Annotated[User, Depends(owner)]) -> User:
    return user


@router.patch("/me", response_model=Profile)
def update_profile(
    body: ProfilePatch, user: Annotated[User, Depends(owner)], db: Database
) -> User:
    changes = body.model_dump(exclude_unset=True, exclude={"previous"})
    # owner() holds the row lock until commit. Compare every field before writing.
    if body.previous is not None:
        previous = body.previous.model_dump(exclude_unset=True)
        if previous.keys() != changes.keys():
            raise HTTPException(422, "INVALID_FIELD")
        for field, value in changes.items():
            if getattr(user, field) not in (previous[field], value):
                raise HTTPException(409, "PROFILE_CHANGED")
    for field, value in changes.items():
        setattr(user, field, value)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "PROFILE_CONFLICT") from None
    return user
