import os
import re
import time
from dataclasses import dataclass
from functools import lru_cache
from typing import Annotated
from uuid import UUID

import jwt
from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jwt import PyJWKClient

ISSUED_AT_SKEW_SECONDS = 5
MAX_ACCESS_SECONDS = 600


@dataclass(frozen=True)
class Identity:
    issuer: str
    subject: str
    client: str
    session_id: UUID


@lru_cache(maxsize=1)
def keys(issuer: str) -> PyJWKClient:
    return PyJWKClient(issuer + ".well-known/jwks.json", timeout=5)


def unauthorized() -> HTTPException:
    return HTTPException(401, "UNAUTHORIZED", headers={"WWW-Authenticate": "Bearer"})


def verify_token(token: str, *, require_verified: bool = True) -> Identity:
    issuer = os.getenv("AUTH0_ISSUER", "")
    audience = os.getenv("AUTH0_AUDIENCE", "")
    clients = {
        os.getenv("AUTH0_WEB_CLIENT_ID", ""),
        os.getenv("AUTH0_MOBILE_CLIENT_ID", ""),
    }
    if (
        not re.fullmatch(r"https://[a-zA-Z0-9.-]+/", issuer)
        or not audience
        or len(clients) != 2
        or "" in clients
        or audience in clients
    ):
        raise HTTPException(503, "AUTH_UNAVAILABLE")
    try:
        header = jwt.get_unverified_header(token)
        if (
            header.get("alg") != "RS256"
            or not isinstance(header.get("kid"), str)
            or not header["kid"]
        ):
            raise unauthorized()
        key = keys(issuer).get_signing_key_from_jwt(token)
        claims = jwt.decode(
            token,
            key.key,
            algorithms=["RS256"],
            audience=audience,
            issuer=issuer,
            leeway=ISSUED_AT_SKEW_SECONDS,
            options={"require": ["exp", "iat", "sub", "azp", "aud", "iss"]},
        )
        # PyJWT applies leeway to every time claim. Keep exp and nbf strict.
        now = time.time()
        if (
            int(claims["exp"]) <= now
            or not 0 < int(claims["exp"]) - int(claims["iat"]) <= MAX_ACCESS_SECONDS
            or ("nbf" in claims and int(claims["nbf"]) > now)
        ):
            raise unauthorized()
    except jwt.PyJWKClientConnectionError:
        raise HTTPException(503, "AUTH_UNAVAILABLE") from None
    except (jwt.PyJWTError, TypeError, ValueError, OverflowError):
        raise unauthorized() from None
    if (
        not isinstance(claims["azp"], str)
        or claims["azp"] not in clients
        or claims.get("gty") == "client-credentials"
        or not isinstance(claims["sub"], str)
        or not claims["sub"].strip()
        or "\x00" in claims["sub"]
        or len(claims["sub"]) > 255
    ):
        raise unauthorized()
    sid = claims.get("https://api.fithub.test/session_id")
    if not isinstance(sid, str) or not re.fullmatch(
        r"[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}", sid
    ):
        raise unauthorized()
    if (
        require_verified
        and claims.get("https://api.fithub.test/email_verified") is not True
    ):
        raise HTTPException(403, "EMAIL_VERIFICATION_REQUIRED")
    return Identity(issuer, claims["sub"], claims["azp"], UUID(sid))


Bearer = Annotated[
    HTTPAuthorizationCredentials | None, Depends(HTTPBearer(auto_error=False))
]


def current_identity(credentials: Bearer) -> Identity:
    if not credentials:
        raise unauthorized()
    return verify_token(credentials.credentials)


def logout_identity(credentials: Bearer) -> Identity:
    if not credentials:
        raise unauthorized()
    return verify_token(credentials.credentials, require_verified=False)
