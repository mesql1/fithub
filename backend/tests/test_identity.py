import json
import os
import time
from collections.abc import Iterator
from unittest.mock import Mock, patch
from uuid import uuid4

import jwt
import pytest
from authlib.common.errors import OAuthError
from authlib.integrations.requests_client import OAuth2Session
from cryptography.hazmat.primitives.asymmetric import rsa
from fastapi.testclient import TestClient
from sqlalchemy import Connection, create_engine, update
from sqlalchemy.engine import make_url
from sqlalchemy.orm import Session

from app.core.auth import keys, verify_token
from app.core.db import database
from app.main import app
from app.modules.identity.models import User
from auth_probe import check_token_lifecycle

ISSUER = "https://tenant.example.com/"
SESSION = "https://api.fithub.test/session_id"
LOGIN = str(uuid4())
KEY = rsa.generate_private_key(public_exponent=65537, key_size=2048)


def token(*, verified: object = True, **claims: object) -> str:
    now = int(time.time())
    payload = {
        "iss": ISSUER,
        "aud": "api",
        "sub": "auth0|1",
        "azp": "web",
        "iat": now,
        SESSION: LOGIN,
        "exp": now + 60,
    }
    if verified is not ...:
        payload["https://api.fithub.test/email_verified"] = verified
    return jwt.encode(
        {**payload, **claims}, KEY, algorithm="RS256", headers={"kid": "test"}
    )


@pytest.fixture
def client(monkeypatch: pytest.MonkeyPatch) -> TestClient:
    keys.cache_clear()
    monkeypatch.setenv("AUTH0_ISSUER", ISSUER)
    monkeypatch.setenv("AUTH0_AUDIENCE", "api")
    monkeypatch.setenv("AUTH0_WEB_CLIENT_ID", "web")
    monkeypatch.setenv("AUTH0_MOBILE_CLIENT_ID", "native")
    return TestClient(app)


def test_no_credentials(client: TestClient) -> None:
    assert client.get("/api/v1/me").status_code == 401
    assert client.get("/health").status_code == 200


@pytest.mark.parametrize(
    "claims",
    [
        {"exp": 1},
        {"exp": int(time.time()) + 3600},
        {SESSION: None},
        {SESSION: "invalid"},
        {"iss": "https://other.example.com/"},
        {"aud": "web"},
        {"sub": ""},
        {"azp": "unknown"},
        {"nbf": int(time.time()) + 3600},
        {"gty": "client-credentials"},
    ],
)
def test_invalid_token(client: TestClient, claims: dict[str, object]) -> None:
    with patch("app.core.auth.PyJWKClient.get_signing_key_from_jwt") as lookup:
        lookup.return_value.key = KEY.public_key()
        response = client.get(
            "/api/v1/me", headers={"Authorization": "Bearer " + token(**claims)}
        )
    assert response.status_code == 401
    assert "auth0|" not in response.text


@pytest.mark.parametrize("azp", ["web", "native"])
@pytest.mark.parametrize("verified", [False, ..., None, "true", 1])
def test_requires_verified_email(
    client: TestClient, azp: str, verified: object
) -> None:
    bearer = token(azp=azp, verified=verified, email_verified=True)
    headers = {"Authorization": "Bearer " + bearer, "Idempotency-Key": str(uuid4())}
    path = "/api/v1/me"
    with patch("app.core.auth.PyJWKClient.get_signing_key_from_jwt") as lookup:
        lookup.return_value.key = KEY.public_key()
        for response in (
            client.get(path, headers=headers),
            client.post(
                path, headers=headers, json={"handle": "runner", "display_name": "Ana"}
            ),
            client.patch(path, headers=headers, json={"bio": "test"}),
        ):
            assert response.status_code == 403
            assert response.json()["code"] == "EMAIL_VERIFICATION_REQUIRED"
            assert response.headers["cache-control"] == "no-store"


@pytest.mark.usefixtures("client")
@pytest.mark.parametrize(
    "verified,subject,accepted",
    [
        (True, "auth0|1", True),
        (False, "auth0|1", False),
        (..., "auth0|1", False),
        (True, "auth0|2", False),
    ],
)
def test_refresh_requires_verified_same_identity(
    verified: object, subject: str, accepted: bool
) -> None:
    oauth = Mock(spec=OAuth2Session)
    renewed = token(azp="native", verified=verified, sub=subject, jti="renewed")
    oauth.refresh_token.side_effect = [
        {"access_token": renewed, "refresh_token": "rotated"},
        OAuthError(error="invalid_grant"),
    ]
    oauth.revoke_token.return_value.status_code = 200
    with patch("app.core.auth.PyJWKClient.get_signing_key_from_jwt") as lookup:
        lookup.return_value.key = KEY.public_key()
        initial = verify_token(token(azp="native"))
        check = check_token_lifecycle(oauth, ISSUER, "initial", initial)
    assert check.access_token == (renewed if accepted else "")
    assert oauth.revoke_token.call_args.kwargs["token"] == "rotated"
    assert "invalid_grant" in check.report


def test_clients(client: TestClient) -> None:
    with patch("app.core.auth.PyJWKClient.get_signing_key_from_jwt") as lookup:
        lookup.return_value.key = KEY.public_key()
        for azp in ("web", "native"):
            assert verify_token(token(azp=azp)).subject == "auth0|1"


def test_small_issuer_clock_skew(client: TestClient) -> None:
    with patch("app.core.auth.PyJWKClient.get_signing_key_from_jwt") as lookup:
        lookup.return_value.key = KEY.public_key()
        assert verify_token(token(iat=int(time.time()) + 3)).subject == "auth0|1"


@pytest.mark.parametrize("field,offset", [("iat", 30), ("nbf", 4), ("exp", -1)])
def test_time_boundaries(client: TestClient, field: str, offset: int) -> None:
    with patch("app.core.auth.PyJWKClient.get_signing_key_from_jwt") as lookup:
        lookup.return_value.key = KEY.public_key()
        bearer = token(**{field: int(time.time()) + offset})
        assert (
            client.get(
                "/api/v1/me", headers={"Authorization": "Bearer " + bearer}
            ).status_code
            == 401
        )


def test_key_rotation(client: TestClient) -> None:
    public = json.loads(jwt.algorithms.RSAAlgorithm.to_jwk(KEY.public_key()))
    with patch(
        "app.core.auth.PyJWKClient.fetch_data",
        side_effect=[
            {"keys": [{**public, "kid": "old"}]},
            {"keys": [{**public, "kid": "test"}]},
        ],
    ) as fetch:
        assert verify_token(token()).subject == "auth0|1"
        assert fetch.call_count == 2


def test_key_service_unavailable(client: TestClient) -> None:
    with patch(
        "app.core.auth.PyJWKClient.fetch_data",
        side_effect=jwt.PyJWKClientConnectionError("offline"),
    ):
        result = client.get(
            "/api/v1/me", headers={"Authorization": "Bearer " + token()}
        )
        assert result.status_code == 503
        assert result.json()["code"] == "AUTH_UNAVAILABLE"


def test_invalid_signature(client: TestClient) -> None:
    with patch("app.core.auth.PyJWKClient.get_signing_key_from_jwt") as lookup:
        lookup.return_value.key = rsa.generate_private_key(
            public_exponent=65537, key_size=2048
        ).public_key()
        assert (
            client.get(
                "/api/v1/me", headers={"Authorization": "Bearer " + token()}
            ).status_code
            == 401
        )


def test_unconfigured(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.delenv("AUTH0_ISSUER")
    assert (
        client.get(
            "/api/v1/me", headers={"Authorization": "Bearer " + token()}
        ).status_code
        == 503
    )


@pytest.fixture
def profile_db() -> Iterator[Connection]:
    url = os.getenv("TEST_DATABASE_URL")
    if not url:
        pytest.skip("Requires disposable PostgreSQL")
    assert make_url(url).database == "fithub_test"
    engine = create_engine(url, hide_parameters=True)
    with engine.connect() as connection, connection.begin() as transaction:

        def test_session() -> Iterator[Session]:
            with Session(
                bind=connection,
                join_transaction_mode="create_savepoint",
                expire_on_commit=False,
            ) as session:
                yield session

        app.dependency_overrides[database] = test_session
        try:
            with patch("app.core.auth.PyJWKClient.get_signing_key_from_jwt") as lookup:
                lookup.return_value.key = KEY.public_key()
                yield connection
        finally:
            app.dependency_overrides.pop(database)
            transaction.rollback()
    engine.dispose()


@pytest.mark.usefixtures("profile_db")
def test_profile_lifecycle_across_clients(client: TestClient) -> None:
    path = "/api/v1/me"
    web = {"Authorization": "Bearer " + token()}
    mobile = {"Authorization": "Bearer " + token(azp="native")}
    registration = {**web, "Idempotency-Key": str(uuid4())}
    body = {"handle": "Runner_01", "display_name": "Ana"}

    missing = client.get(path, headers=mobile)
    assert missing.status_code == 404
    assert missing.json()["code"] == "PROFILE_NOT_FOUND"
    assert client.post(path, headers=web, json=body).status_code == 422
    created = client.post(path, headers=registration, json=body)
    assert created.status_code == 201
    initial = {
        "id": created.json()["id"],
        "handle": "runner_01",
        "display_name": "Ana",
        "bio": "",
        "preferred_unit": "kg",
        "timezone": "UTC",
        "profile_public": False,
    }
    assert created.json() == initial
    mobile_read = client.get(path, headers=mobile)
    assert mobile_read.status_code == 200
    assert mobile_read.json() == initial

    edits = {
        "handle": "RUNNER_02",
        "display_name": "Ana Silva",
        "bio": "Treino de força",
        "timezone": "America/Sao_Paulo",
        "preferred_unit": "lb",
    }
    updated = client.patch(path, headers=mobile, json=edits)
    expected = {**initial, **edits, "handle": "runner_02"}
    assert updated.status_code == 200
    assert updated.json() == expected
    assert client.get(path, headers=web).json() == expected

    replay = client.post(path, headers=registration, json=body)
    assert replay.status_code == 201
    assert replay.json() == expected
    duplicate = client.post(
        path, headers={**mobile, "Idempotency-Key": str(uuid4())}, json=body
    )
    assert duplicate.status_code == 409
    assert duplicate.json()["code"] == "PROFILE_EXISTS"

    for invalid in ({"bio": None}, {"preferred_unit": "oz"}, {"profile_public": True}):
        response = client.patch(
            path, headers=web, json={"display_name": "Rejected", **invalid}
        )
        assert response.status_code == 422
    assert client.get(path, headers=mobile).json() == expected
    cleared = client.patch(path, headers=web, json={"bio": ""})
    assert cleared.status_code == 200
    assert client.get(path, headers=mobile).json() == {**expected, "bio": ""}
    for response in (
        missing,
        created,
        mobile_read,
        updated,
        replay,
        duplicate,
        cleared,
    ):
        assert response.headers["cache-control"] == "no-store"


def test_profile_isolation(client: TestClient, profile_db: Connection) -> None:
    path = "/api/v1/me"
    a = {
        "Authorization": "Bearer " + token(),
        "Idempotency-Key": str(uuid4()),
    }
    b = {
        "Authorization": "Bearer " + token(sub="auth0|2", azp="native"),
        "Idempotency-Key": str(uuid4()),
    }
    body = {"handle": "ALICE", "display_name": "Alice"}
    assert client.get(path, headers=a).status_code == 404
    created = client.post(path, headers=a, json=body)
    assert created.status_code == 201
    profile = created.json()
    assert profile["handle"] == "alice" and not profile["profile_public"]
    assert "auth0|" not in created.text
    assert client.post(path, headers=a, json=body).json() == profile
    assert (
        client.post(path, headers=a, json={**body, "handle": "other"}).status_code
        == 409
    )
    assert client.post(path, headers=b, json=body).status_code == 409
    second = client.post(path, headers=b, json={"handle": "bob", "display_name": "Bob"})
    assert second.status_code == 201 and second.json()["id"] != profile["id"]
    assert (
        client.patch(
            path, headers=b, json={"id": profile["id"], "bio": "bad"}
        ).status_code
        == 422
    )
    assert client.patch(path, headers=b, json={"handle": "Alice"}).status_code == 409
    assert (
        client.patch(path, headers=b, json={"timezone": "invalid"}).status_code == 422
    )
    assert (
        client.patch(
            path,
            headers=b,
            json={"bio": "Treinos", "timezone": "America/Sao_Paulo"},
        ).json()["bio"]
        == "Treinos"
    )
    result = client.get(path, headers=a)
    assert result.json() == profile and result.headers["cache-control"] == "no-store"
    assert client.get(path + "/" + profile["id"], headers=b).status_code == 404

    profile_db.execute(
        update(User).where(User.handle == "alice").values(status="deactivated")
    )
    assert client.get(path, headers=a).status_code == 403
    assert client.patch(path, headers=a, json={"bio": "blocked"}).status_code == 403
    assert client.get(path, headers=b).status_code == 200


@pytest.mark.usefixtures("profile_db")
def test_individual_logout(client: TestClient) -> None:
    def headers(**claims: object) -> dict[str, str]:
        return {"Authorization": "Bearer " + token(**claims)}

    path = "/api/v1/me"
    first = headers()
    renewed = headers(jti="rotated")
    other = headers(**{SESSION: str(uuid4())})
    mobile = headers(azp="native")
    assert (
        client.post(
            path,
            headers={**first, "Idempotency-Key": str(uuid4())},
            json={"handle": "tester", "display_name": "Ana"},
        ).status_code
        == 201
    )
    for _ in range(2):
        assert client.post("/api/v1/session/logout", headers=first).status_code == 204
    for blocked in (first, renewed, headers(jti="late")):
        assert client.get(path, headers=blocked).status_code == 401
        assert (
            client.patch(path, headers=blocked, json={"bio": "denied"}).status_code
            == 401
        )
    for valid in (other, mobile):
        assert client.get(path, headers=valid).json()["bio"] == ""
    assert (
        client.post(
            "/api/v1/session/logout", headers=headers(verified=False, azp="native")
        ).status_code
        == 204
    )
    assert client.get(path, headers=mobile).status_code == 401


@pytest.mark.usefixtures("profile_db")
def test_conditional_profile_patch(client: TestClient) -> None:
    path = "/api/v1/me"
    web = {"Authorization": "Bearer " + token()}
    mobile = {"Authorization": "Bearer " + token(azp="native")}
    created = client.post(
        path,
        headers={**web, "Idempotency-Key": str(uuid4())},
        json={"handle": "runner", "display_name": "Ana"},
    )
    assert created.status_code == 201
    edit = {"bio": "Web", "previous": {"bio": ""}}
    for _ in range(2):  # Retrying a committed write after a lost response is safe.
        assert client.patch(path, headers=web, json=edit).status_code == 200
    other = {"preferred_unit": "lb", "previous": {"preferred_unit": "kg"}}
    saved = client.patch(path, headers=mobile, json=other)
    assert saved.status_code == 200
    assert saved.json()["bio"] == "Web"
    conflict = client.patch(
        path,
        headers=mobile,
        json={
            "bio": "Mobile",
            "display_name": "Bia",
            "previous": {"bio": "", "display_name": "Ana"},
        },
    )
    assert conflict.status_code == 409
    assert conflict.json()["code"] == "PROFILE_CHANGED"
    assert "Web" not in conflict.text
    for previous in (None, {}, {"timezone": "UTC"}, {"bio": None}):
        invalid = {"bio": "invalid", "previous": previous}
        assert client.patch(path, headers=web, json=invalid).status_code == 422
    assert client.get(path, headers=web).json() == saved.json()


def test_patch_schema() -> None:
    from pydantic import ValidationError

    from app.modules.identity.schemas import Edit

    schema = app.openapi()["components"]["schemas"]["Edit"]
    assert not schema.get("required")
    assert Edit().model_dump(exclude_unset=True) == {}
    assert Edit(bio="").model_dump(exclude_unset=True) == {"bio": ""}
    for name, field in schema["properties"].items():
        assert field["type"] == "string"
        assert "default" not in field
        with pytest.raises(ValidationError):
            Edit.model_validate({name: None})
