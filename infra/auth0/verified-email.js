// Auth0 Post Login, including refresh token exchanges for the FitHub Dev API.
exports.onExecutePostLogin = async (event, api) => {
  if (event.resource_server?.identifier !== "https://api.fithub.test") return;
  const renewing = event.transaction?.protocol === "oauth2-refresh-token" || !!event.refresh_token;
  const session = renewing
    ? event.refresh_token?.metadata?.fithub_session
    : require("crypto").randomUUID();
  if (!session) return api.access.deny("Login required");
  if (!renewing && event.transaction?.requested_scopes?.includes("offline_access")) {
    api.refreshToken.setMetadata("fithub_session", session);
  }
  api.accessToken.setCustomClaim("https://api.fithub.test/session_id", session);
  api.accessToken.setCustomClaim(
    "https://api.fithub.test/email_verified",
    event.user.email_verified === true
  );
};
