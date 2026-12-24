"""Local-only T02 smoke test. Never mount this app in the API."""

import argparse
import os
import re
import secrets
from collections.abc import Awaitable, Callable
from dataclasses import dataclass, field
from time import monotonic, time
from urllib.parse import urlencode

import jwt
import uvicorn
from authlib.common.errors import OAuthError
from authlib.integrations.requests_client import OAuth2Session
from fastapi import FastAPI, HTTPException, Request, Response
from fastapi.responses import HTMLResponse, PlainTextResponse, RedirectResponse
from requests import RequestException
from starlette.middleware.trustedhost import TrustedHostMiddleware

from app.core.auth import Identity, verify_token

ORIGIN = "http://127.0.0.1:8765"
TTL = 600


@dataclass
class TokenCheck:
    report: str
    access_token: str = field(default="", repr=False)
    expires_at: int = 0
    expiration_report: str = ""


def check_token_lifecycle(
    oauth: OAuth2Session, issuer: str, refresh_token: str | None, principal: Identity
) -> TokenCheck:
    if not refresh_token:
        return TokenCheck("O Auth0 não emitiu um refresh token.")
    token_url = issuer + "oauth/token"
    revoke_url = issuer + "oauth/revoke"
    try:
        refreshed = oauth.refresh_token(
            token_url, refresh_token=refresh_token, allow_redirects=False
        )
        refresh_token = refreshed.get("refresh_token") or refresh_token
    except (OAuthError, RequestException, ValueError):
        return TokenCheck("A renovação falhou. Revogação e expiração não verificadas.")

    try:
        access_token = refreshed["access_token"]
        if verify_token(access_token) != principal:
            raise ValueError("Principal changed during refresh")
        # Read the deadline only after the application's validator accepted the token.
        expires_at = int(
            jwt.decode(access_token, options={"verify_signature": False})["exp"]
        )
    except (HTTPException, jwt.PyJWTError, KeyError, TypeError, ValueError):
        access_token, expires_at = "", 0

    report = (
        "Token renovado e validado para a mesma identidade."
        if access_token
        else "O backend rejeitou o token renovado."
    )
    try:
        response = oauth.revoke_token(
            revoke_url,
            token=refresh_token,
            token_type_hint="refresh_token",
            allow_redirects=False,
        )
        if response.status_code != 200:
            raise ValueError("Revocation failed")
        try:
            retry = oauth.refresh_token(
                token_url, refresh_token=refresh_token, allow_redirects=False
            )
        except OAuthError as exc:
            if exc.error != "invalid_grant":
                raise
            report += " O Auth0 recusou a renovação após a revogação (invalid_grant)."
        else:
            report += " O Auth0 ainda aceitou a renovação após a revogação."
            oauth.revoke_token(
                revoke_url,
                token=retry.get("refresh_token") or refresh_token,
                token_type_hint="refresh_token",
                allow_redirects=False,
            )
    except (OAuthError, RequestException, ValueError):
        report += " Não foi possível confirmar a revogação."
    return TokenCheck(report, access_token, expires_at)


@dataclass
class ProbeResult:
    failure: str
    expires_at: float
    token_check: TokenCheck | None = None


def create_probe(*, token_lifecycle: bool = False) -> FastAPI:
    issuer = os.environ["AUTH0_ISSUER"]
    if not re.fullmatch(r"https://[a-zA-Z0-9.-]+/", issuer):
        raise ValueError("Invalid issuer")
    client_id = os.environ["AUTH0_MOBILE_CLIENT_ID"]
    audience = os.environ["AUTH0_AUDIENCE"]
    probe = FastAPI(openapi_url=None)
    probe.add_middleware(TrustedHostMiddleware, allowed_hosts=["127.0.0.1"])
    pending: dict[str, tuple[str, str, float]] = {}
    results: dict[str, ProbeResult] = {}

    @probe.middleware("http")
    async def privacy(
        request: Request, call_next: Callable[[Request], Awaitable[Response]]
    ) -> Response:
        response = await call_next(request)
        response.headers["Cache-Control"] = "no-store"
        # A no-referrer document can submit a form with Origin: null.
        # Preserve the local form origin without forwarding callback parameters.
        response.headers["Referrer-Policy"] = (
            "same-origin" if request.url.path == "/result" else "no-referrer"
        )
        response.headers["Content-Security-Policy"] = (
            "default-src 'none'; frame-ancestors 'none'"
        )
        return response

    def session() -> OAuth2Session:
        return OAuth2Session(
            client_id,
            redirect_uri=ORIGIN + "/callback",
            scope="openid offline_access" if token_lifecycle else "openid",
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
        failure = "O Auth0 não retornou um código de autorização."
        token_check = None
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
                    access_token = tokens["access_token"]
                    principal = verify_token(access_token)
                    failure = ""
                    if token_lifecycle:
                        token_check = check_token_lifecycle(
                            oauth, issuer, tokens.get("refresh_token"), principal
                        )
            except RequestException:
                failure = "Falha na conexão ao trocar o código."
            except (OAuthError, KeyError, ValueError):
                failure = "A troca do código não forneceu um token de acesso válido."
            except HTTPException as exc:
                failure = (
                    "Configuração ou chaves do Auth0 indisponíveis."
                    if exc.status_code == 503
                    else "O backend rejeitou o token de acesso."
                )
                # Log only the exception class, never its text or the token.
                if exc.__context__:
                    print(type(exc.__context__).__name__, flush=True)
        results[key] = ProbeResult(failure, monotonic() + TTL, token_check)
        print(failure or "Access token validated", flush=True)
        if token_check:
            print(token_check.report, flush=True)
        return RedirectResponse("/result", 303)

    @probe.get("/result")
    def result(request: Request) -> Response:
        key = request.cookies.get("probe", "")
        entry = results.get(key)
        if not entry or entry.expires_at <= monotonic():
            results.pop(key, None)
            return PlainTextResponse(
                "Sessão ausente ou expirada. Reinicie a prova.", 400
            )
        if entry.failure:
            return PlainTextResponse(entry.failure, 400)
        token_summary = ""
        if check := entry.token_check:
            token_summary = f"<p>{check.report}</p>"
            if check.access_token:
                remaining = check.expires_at - int(time())
                if remaining > 0:
                    token_summary += (
                        f"<p>Recarregue após {remaining} s para testar a expiração.</p>"
                    )
                else:
                    try:
                        verify_token(check.access_token)
                    except HTTPException as exc:
                        check.expiration_report = (
                            "O backend recusou o token após a expiração (401)."
                            if exc.status_code == 401
                            else "Validação indisponível após expiração."
                        )
                    else:
                        check.expiration_report = (
                            "O backend aceitou o token após a expiração."
                        )
                    check.access_token = ""
                    print(check.expiration_report, flush=True)
            if check.expiration_report:
                token_summary += f"<p>{check.expiration_report}</p>"
        return HTMLResponse(
            '<meta charset="utf-8"><h1>FitHub · Login validado</h1>'
            "<p>O backend validou o token de acesso. Nenhum token foi gravado em disco.</p>"
            f"{token_summary}"
            '<form method="post" action="/logout"><button>Encerrar sessão de teste</button></form>'
        )

    @probe.post("/logout")
    def logout(request: Request) -> Response:
        if request.headers.get("origin") != ORIGIN:
            return PlainTextResponse("Origem inválida.", 400)
        entry = results.pop(request.cookies.get("probe", ""), None)
        if not entry or entry.failure or entry.expires_at <= monotonic():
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
    parser = argparse.ArgumentParser()
    parser.add_argument("--token-lifecycle", action="store_true")
    args = parser.parse_args()
    uvicorn.run(
        create_probe(token_lifecycle=args.token_lifecycle),
        host="127.0.0.1",
        port=8765,
        access_log=False,
    )
