import { Auth0Client } from "@auth0/nextjs-auth0/server";

import { SessionStore, absoluteDuration, inactivityDuration } from "./sessions";

const runtime = process as typeof process & { fitHubWebSessions?: SessionStore };

const configured = [
  process.env.APP_BASE_URL,
  process.env.AUTH0_DOMAIN,
  process.env.AUTH0_CLIENT_ID,
  process.env.AUTH0_CLIENT_SECRET,
  process.env.AUTH0_SECRET,
  process.env.AUTH0_AUDIENCE,
  process.env.FITHUB_API_URL,
].every(Boolean);

if (configured) runtime.fitHubWebSessions ??= new SessionStore();

export const auth0 = configured
  ? new Auth0Client({
      signInReturnToPath: "/perfil",
      authorizationParameters: {
        audience: process.env.AUTH0_AUDIENCE,
        scope: "openid offline_access",
        prompt: "login",
      },
      sessionStore: runtime.fitHubWebSessions,
      session: { absoluteDuration, inactivityDuration },
      includeIdTokenHintInOIDCLogoutUrl: false,
      enableAccessTokenEndpoint: false,
    })
  : null;
