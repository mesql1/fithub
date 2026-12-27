from uuid import UUID, uuid4

from sqlalchemy import CheckConstraint, ForeignKey, String, UniqueConstraint
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class Base(DeclarativeBase):
    pass


class User(Base):
    __tablename__ = "users"
    __table_args__ = (
        CheckConstraint("status in ('active','deletion_requested','deactivated')"),
        CheckConstraint("preferred_unit in ('kg','lb')"),
        CheckConstraint("handle=lower(handle)"),
    )
    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
    handle: Mapped[str] = mapped_column(String(30), unique=True)
    display_name: Mapped[str] = mapped_column(String(80))
    bio: Mapped[str] = mapped_column(String(500), default="")
    timezone: Mapped[str] = mapped_column(String(100), default="UTC")
    preferred_unit: Mapped[str] = mapped_column(String(2), default="kg")
    profile_public: Mapped[bool] = mapped_column(default=False)
    status: Mapped[str] = mapped_column(default="active")


class AuthIdentity(Base):
    __tablename__ = "auth_identities"
    __table_args__ = (UniqueConstraint("issuer", "subject"),)
    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
    user_id: Mapped[UUID] = mapped_column(ForeignKey("users.id"))
    issuer: Mapped[str]
    subject: Mapped[str] = mapped_column(String(255))
    registration_key: Mapped[UUID]
    registration_hash: Mapped[str] = mapped_column(String(64))


class RevokedSession(Base):
    __tablename__ = "revoked_sessions"
    session_id: Mapped[UUID] = mapped_column(primary_key=True)
    client: Mapped[str] = mapped_column(primary_key=True)
