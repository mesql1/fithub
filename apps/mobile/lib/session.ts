import type Auth0 from "react-native-auth0";

type Session = Pick<Auth0["credentialsManager"], "getCredentials" | "clearCredentials">;

export async function restore(manager: Pick<Session, "getCredentials">) {
  try {
    const credentials = await manager.getCredentials(undefined, 15);
    return { state: "active" as const, token: credentials.accessToken };
  } catch (error) {
    const code = (error as { code?: string })?.code;
    return { state: code === "NO_CREDENTIALS" ? ("anonymous" as const) : ("unavailable" as const) };
  }
}

export async function signOut(
  client: {
    credentialsManager: Session;
    auth: Pick<Auth0["auth"], "revoke">;
    webAuth: Pick<Auth0["webAuth"], "clearSession">;
  },
  reset: () => void,
  block: (token: string) => Promise<boolean>,
) {
  reset();
  const manager = client.credentialsManager;
  const credentials = await manager.getCredentials().catch(() => null);
  const cleared = await manager.clearCredentials().then(
    () => true,
    () => false,
  );
  let blocked = false;
  if (credentials?.accessToken) {
    try {
      blocked = await block(credentials.accessToken);
    } catch {
      // Still revoke the current renewal and close browser SSO.
    }
  }
  const refreshToken = credentials?.refreshToken;
  const revoked =
    !refreshToken ||
    (await client.auth.revoke({ refreshToken }).then(
      () => true,
      () => false,
    ));
  const closed = await client.webAuth.clearSession().then(
    () => true,
    () => false,
  );
  return !cleared ? "storage" : blocked && revoked && closed ? "complete" : "local";
}
