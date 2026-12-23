"""Local-only T02 smoke test. Never mount this app in the API."""

import os
import re
import secrets
from collections.abc import Awaitable, Callable
from time import monotonic
from urllib.parse import urlencode

import uvicorn
from authlib.common.errors import OAuthError
from authlib.integrations.requests_client import OAuth2Session
from fastapi import FastAPI, HTTPException, Request, Response
from fastapi.responses import HTMLResponse, PlainTextResponse, RedirectResponse
from requests import RequestException
from starlette.middleware.trustedhost import TrustedHostMiddleware

from app.core.auth import verify_token

ORIGIN = "http://127.0.0.1:8765"
TTL = 600


def create_probe() -> FastAPI:
    issuer = os.environ["AUTH0_ISSUER"]
    if not re.fullmatch(r"https://[a-zA-Z0-9.-]+/", issuer):
        raise ValueError("Invalid issuer")
    client_id = os.environ["AUTH0_MOBILE_CLIENT_ID"]
    audience = os.environ["AUTH0_AUDIENCE"]
    probe = FastAPI(openapi_url=None)
    probe.add_middleware(TrustedHostMiddleware, allowed_hosts=["127.0.0.1"])
    pending: dict[str, tuple[str, str, float]] = {}
    results: dict[str, tuple[bool, float]] = {}

    @probe.middleware("http")
    async def privacy(
        request: Request, call_next: Callable[[Request], Awaitable[Response]]
    ) -> Response:
        response = await call_next(request)
        response.headers["Cache-Control"] = "no-store"
        response.headers["Referrer-Policy"] = "no-referrer"
        response.headers["Content-Security-Policy"] = (
            "default-src 'none'; frame-ancestors 'none'"
        )
        return response

    def session() -> OAuth2Session:
        return OAuth2Session(
            client_id,
            redirect_uri=ORIGIN + "/callback",
            scope="openid",
            token_endpoint_auth_method="none",
            code_challenge_method="S256",
            default_timeout=10,
        )

    @probe.get("/login")
    async def login() -> Response:
        verifier = secrets.token_urlsafe(48)
        key = secrets.token_urlsafe()
        with session() as oauth:
            url, state = oauth.create_authorization_url(
                issuer + "authorize", code_verifier=verifier, audience=audience
            )
        pending.clear()
        results.clear()
        pending[key] = (state, verifier, monotonic() + TTL)
        response = RedirectResponse(url, 303)
        response.set_cookie("probe", key, httponly=True, samesite="lax", max_age=TTL)
        return response

    @probe.get("/callback")
    def callback(request: Request) -> Response:
        key = request.cookies.get("probe", "")
        entry = pending.get(key)
        state = request.query_params.get("state", "")
        if (
            not entry
            or monotonic() >= entry[2]
            or not state.isascii()
            or not secrets.compare_digest(entry[0], state)
        ):
            return PlainTextResponse("Retorno inválido ou expirado.", 400)
        if pending.pop(key, None) is None:
            return PlainTextResponse("Retorno já utilizado.", 400)
        valid = False
        code = request.query_params.get("code")
        if code and "error" not in request.query_params:
            try:
                with session() as oauth:
                    tokens = oauth.fetch_token(
                        issuer + "oauth/token",
                        grant_type="authorization_code",
                        code=code,
                        code_verifier=entry[1],
                        allow_redirects=False,
                    )
                    verify_token(tokens["access_token"])
                    valid = True
            except (OAuthError, RequestException, HTTPException, KeyError, ValueError):
                # Provider errors can contain private authorization data.
                valid = False
        results[key] = (valid, monotonic() + TTL)
        print("Access token validated" if valid else "Login failed", flush=True)
        return RedirectResponse("/result", 303)

    @probe.get("/result")
    def result(request: Request) -> Response:
        valid, expiry = results.get(request.cookies.get("probe", ""), (False, 0))
        if not valid or expiry <= monotonic():
            return PlainTextResponse("Login não validado. Reinicie a prova.", 400)
        return HTMLResponse(
            '<meta charset="utf-8"><h1>FitHub · Login validado</h1>'
            "<p>O backend validou o token de acesso. Nenhum token foi salvo.</p>"
            '<form method="post" action="/logout"><button>Encerrar sessão de teste</button></form>'
        )

    @probe.post("/logout")
    def logout(request: Request) -> Response:
        if request.headers.get("origin") != ORIGIN or not results.pop(
            request.cookies.get("probe", ""), None
        ):
            return PlainTextResponse("Sessão inválida.", 400)
        params = urlencode({"client_id": client_id, "returnTo": ORIGIN + "/signed-out"})
        response = RedirectResponse(issuer + "v2/logout?" + params, 303)
        response.delete_cookie("probe")
        return response

    @probe.get("/signed-out")
    def signed_out() -> Response:
        return PlainTextResponse("Retorno do logout recebido. Pode fechar esta aba.")

    return probe


if __name__ == "__main__":
    uvicorn.run(create_probe(), host="127.0.0.1", port=8765, access_log=False)
