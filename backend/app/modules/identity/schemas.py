from typing import Annotated, Literal
from uuid import UUID
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from pydantic import BaseModel, ConfigDict, Field, field_validator
from pydantic.json_schema import SkipJsonSchema

Handle = Annotated[str, Field(pattern=r"^[a-z0-9_]{3,30}$")]
Name = Annotated[str, Field(min_length=1, max_length=80)]


class ProfileInput(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    @field_validator("handle", mode="before", check_fields=False)
    @classmethod
    def normalize(cls, value: object) -> object:
        return value.strip().lower() if isinstance(value, str) else value

    @field_validator("*", mode="before")
    @classmethod
    def valid_text(cls, value: object) -> object:
        if isinstance(value, str) and "\x00" in value:
            raise ValueError("Invalid text")
        return value


class Register(ProfileInput):
    handle: Handle
    display_name: Name


def omitted() -> None:
    return None


class Edit(ProfileInput):
    handle: Handle | SkipJsonSchema[None] = Field(default_factory=omitted)
    display_name: Name | SkipJsonSchema[None] = Field(default_factory=omitted)
    bio: str | SkipJsonSchema[None] = Field(default_factory=omitted, max_length=500)
    timezone: str | SkipJsonSchema[None] = Field(
        default_factory=omitted, max_length=100
    )
    preferred_unit: Literal["kg", "lb"] | SkipJsonSchema[None] = Field(
        default_factory=omitted
    )

    @field_validator("*", mode="before")
    @classmethod
    def non_null(cls, value: object) -> object:
        if value is None:
            raise ValueError("Null not allowed")
        return value

    @field_validator("timezone")
    @classmethod
    def valid_timezone(cls, value: str) -> str:
        try:
            ZoneInfo(value)
        except (ZoneInfoNotFoundError, ValueError):
            raise ValueError("Invalid timezone") from None
        return value


class ProfilePatch(Edit):
    previous: Edit | SkipJsonSchema[None] = Field(default_factory=omitted)


class Profile(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: UUID
    handle: str
    display_name: str
    bio: str
    timezone: str
    preferred_unit: Literal["kg", "lb"]
    profile_public: bool
