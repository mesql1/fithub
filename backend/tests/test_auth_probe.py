from unittest.mock import patch
from urllib.parse import parse_qs, urlsplit
from uuid import uuid4

import jwt
import pytest
from authlib.common.errors import OAuthError
from fastapi import HTTPException
from fastapi.testclient import TestClient
from requests import Response

from app.core.auth import Identity
from auth_probe import ORIGIN, create_probe


@pytest.fixture
def client(monkeypatch: pytest.MonkeyPatch) -> TestClient:
    monkeypatch.setenv("AUTH0_ISSUER", "https://tenant.example.com/")
    monkeypatch.setenv("AUTH0_AUDIENCE", "https://api.fithub.test")
    monkeypatch.setenv("AUTH0_MOBILE_CLIENT_ID", "native")
    return TestClient(create_probe(), base_url=ORIGIN, follow_redirects=False)


def test_login_request(client: TestClient) -> None:
    response = client.get("/login")
    url = urlsplit(response.headers["location"])
    params = parse_qs(url.query)
    assert url.hostname == "tenant.example.com"
    assert params["redirect_uri"] == [ORIGIN + "/callback"]
    assert params["code_challenge_method"] == ["S256"]
    assert params["client_id"] == ["native"]
    assert params["audience"] == ["https://api.fithub.test"]
    assert "code_verifier" not in params
    assert "client_secret" not in params
    assert response.headers["cache-control"] == "no-store"


def test_reject_unbound_callback(client: TestClient) -> None:
    start = client.get("/login")
    state = parse_qs(urlsplit(start.headers["location"]).query)["state"][0]
    with patch("auth_probe.OAuth2Session.fetch_token") as fetch:
        assert client.get("/callback?code=fake&state=wrong").status_code == 400
        client.cookies.clear()
        assert (
            client.get("/callback", params={"code": "fake", "state": state}).status_code
            == 400
        )
        fetch.assert_not_called()


def test_callback_consumed_once(client: TestClient) -> None:
    start = client.get("/login")
    state = parse_qs(urlsplit(start.headers["location"]).query)["state"][0]
    query = {"code": "fake", "state": state}
    with (
        patch(
            "auth_probe.OAuth2Session.fetch_token",
            return_value={"access_token": "test-only"},
        ) as fetch,
        patch("auth_probe.verify_token") as verify,
    ):
        result = client.get("/callback", params=query)
        assert result.status_code == 303
        assert "test-only" not in str(result.headers)
        verify.assert_called_once_with("test-only")
        assert client.get("/callback", params=query).status_code == 400
        fetch.assert_called_once()


def test_exchange_and_logout(client: TestClient) -> None:
    start = client.get("/login")
    state = parse_qs(urlsplit(start.headers["location"]).query)["state"][0]
    reply = Response()
    reply.status_code = 200
    reply._content = b'{"access_token":"test-only","token_type":"Bearer"}'
    with (
        patch("requests.Session.send", return_value=reply) as send,
        patch("auth_probe.verify_token") as verify,
    ):
        result = client.get("/callback", params={"code": "fake", "state": state})
        assert result.status_code == 303
        verify.assert_called_once_with("test-only")
        request = send.call_args.args[0]
        assert request.url == "https://tenant.example.com/oauth/token"
        form = parse_qs(request.body)
        assert form["client_id"] == ["native"]
        assert form["redirect_uri"] == [ORIGIN + "/callback"]
        assert form["code_verifier"] and "client_secret" not in form
        assert not send.call_args.kwargs["allow_redirects"]
    page = client.get("/result")
    assert page.status_code == 200
    assert page.headers["referrer-policy"] == "same-origin"
    assert result.headers["referrer-policy"] == "no-referrer"
    assert client.post("/logout").status_code == 400
    for origin in ("null", "https://other.example.com"):
        assert client.post("/logout", headers={"origin": origin}).status_code == 400
    logout = client.post("/logout", headers={"origin": ORIGIN})
    assert logout.status_code == 303
    assert parse_qs(urlsplit(logout.headers["location"]).query)["returnTo"] == [
        ORIGIN + "/signed-out"
    ]
    assert client.get("/result").status_code == 400


@pytest.mark.parametrize("status,expected", [(401, "rejeitou"), (503, "indisponíveis")])
def test_safe_validation_error(
    client: TestClient, status: int, expected: str, capsys: pytest.CaptureFixture[str]
) -> None:
    from fastapi import HTTPException

    start = client.get("/login")
    state = parse_qs(urlsplit(start.headers["location"]).query)["state"][0]
    with (
        patch(
            "auth_probe.OAuth2Session.fetch_token",
            return_value={"access_token": "test-only"},
        ),
        patch(
            "auth_probe.verify_token",
            side_effect=HTTPException(status, "private-detail"),
        ),
    ):
        client.get("/callback", params={"code": "fake", "state": state})
    response = client.get("/result")
    assert response.status_code == 400 and expected in response.text
    assert client.post("/logout", headers={"origin": ORIGIN}).status_code == 400
    output = response.text + capsys.readouterr().out
    assert "private-detail" not in output and "test-only" not in output


def test_real_probe_sequence_with_simulated_provider(
    client: TestClient,
    capsys: pytest.CaptureFixture[str],
) -> None:
    with TestClient(
        create_probe(token_lifecycle=True), base_url=ORIGIN, follow_redirects=False
    ) as lifecycle:
        start = lifecycle.get("/login")
        params = parse_qs(urlsplit(start.headers["location"]).query)
        assert params["scope"] == ["openid offline_access"]
        principal = Identity(
            "https://tenant.example.com/", "test-user", "native", uuid4()
        )
        renewed = jwt.encode({"exp": 1200}, "", algorithm="none")
        reply = Response()
        reply.status_code = 200
        with (
            patch("auth_probe.time", return_value=1100) as clock,
            patch(
                "auth_probe.verify_token",
                side_effect=[principal, principal, HTTPException(401)],
            ) as validate,
            patch(
                "auth_probe.OAuth2Session.fetch_token",
                return_value={
                    "access_token": "access-initial",
                    "refresh_token": "refresh-initial",
                },
            ),
            patch(
                "auth_probe.OAuth2Session.refresh_token",
                side_effect=[
                    {"access_token": renewed, "refresh_token": "refresh-rotated"},
                    OAuthError(error="invalid_grant"),
                ],
            ) as refresh,
            patch(
                "auth_probe.OAuth2Session.revoke_token", return_value=reply
            ) as revoke,
        ):
            assert (
                lifecycle.get(
                    "/callback", params={"code": "code", "state": params["state"][0]}
                ).status_code
                == 303
            )
            before = lifecycle.get("/result")
            assert "invalid_grant" in before.text
            assert "100 s" in before.text
            clock.return_value = 1201
            after = lifecycle.get("/result")
            assert "após a expiração (401)" in after.text
            assert lifecycle.get("/result").text == after.text
            assert [
                call.kwargs["refresh_token"] for call in refresh.call_args_list
            ] == ["refresh-initial", "refresh-rotated"]
            assert revoke.call_args.kwargs["token"] == "refresh-rotated"
            assert [call.args[0] for call in validate.call_args_list] == [
                "access-initial",
                renewed,
                renewed,
            ]
            combined = before.text + after.text + capsys.readouterr().out
            assert not any(
                value in combined
                for value in (
                    renewed,
                    "refresh-rotated",
                    "refresh-initial",
                    "access-initial",
                )
            )
