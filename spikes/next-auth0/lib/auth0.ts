import { Auth0Client } from "@auth0/nextjs-auth0/server";

import { SessionStore, absoluteDuration, inactivityDuration } from "./sessions";

const runtime = process as typeof process & { fitHubSessions?: SessionStore };

export const auth0 = new Auth0Client({
  authorizationParameters: {
    audience: process.env.AUTH0_AUDIENCE,
    scope: "openid offline_access",
    prompt: "login",
  },
  sessionStore: runtime.fitHubSessions ??= new SessionStore(),
  session: { absoluteDuration, inactivityDuration },
  includeIdTokenHintInOIDCLogoutUrl: false,
  enableAccessTokenEndpoint: false,
});
