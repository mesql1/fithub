import { NextRequest, NextResponse } from "next/server";

import { auth0 } from "./lib/auth0";
import { profileApi } from "./lib/profile";
import { serialized } from "./lib/sessions";

export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname.replace(/\/+$/, "");
  const logout = path === "/auth/logout";
  if (logout && (request.method !== "POST" || request.headers.get("origin") !== process.env.APP_BASE_URL)) {
    return new NextResponse(null, { status: 403 });
  }
  const session = await auth0.getSession(request);
  if (!session && !logout) return auth0.middleware(request);

  return serialized(session?.internal.sid || session?.user.sub || "anonymous", async () => {
    if (logout) {
      let confirmed = !session;
      try {
        const url = process.env.FITHUB_API_URL;
        if (session && url) {
          const { token } = await auth0.getAccessToken(request, NextResponse.next());
          const result = await profileApi(token, url).POST("/api/v1/session/logout", {
            signal: AbortSignal.timeout(7000),
          });
          confirmed = result.response.status === 204;
        }
      } catch {
        // Always remove the local session, including after a network failure.
      }
      const result = await auth0.middleware(new NextRequest(new URL("/auth/logout", request.url), {
        headers: { cookie: request.headers.get("cookie") ?? "" },
      }));
      if (!confirmed) {
        const warning = new NextResponse("Sessão local encerrada. Saída remota não confirmada.", {
          status: 503, headers: { "Cache-Control": "no-store" },
        });
        for (const cookie of result.cookies.getAll()) warning.cookies.set(cookie);
        return warning;
      }
      return new NextResponse(result.body, {
        status: result.headers.has("location") ? 303 : result.status,
        headers: result.headers,
      });
    }

    const response = await auth0.middleware(request);
    if (path === "/identity" || path === "/isolation") {
      try {
        await auth0.getAccessToken(request, response);
      } catch {
        return NextResponse.redirect(new URL("/auth/login?returnTo=%2Fidentity", request.url), 303);
      }
    }
    return response;
  });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
