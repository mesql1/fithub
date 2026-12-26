// Auth0 Post Login, including refresh token exchanges for the FitHub Dev API.
exports.onExecutePostLogin = async (event, api) => {
  if (event.resource_server?.identifier !== "https://api.fithub.test") return;
  api.accessToken.setCustomClaim(
    "https://api.fithub.test/email_verified",
    event.user.email_verified === true
  );
};
