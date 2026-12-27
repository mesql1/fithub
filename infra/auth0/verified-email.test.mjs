import assert from "node:assert/strict";
import test from "node:test";
import { onExecutePostLogin } from "./verified-email.js";

async function claims(identifier, verified, protocol = "oidc-basic-profile", metadata = {}) {
  const result = {};
  await onExecutePostLogin({
    resource_server: identifier ? { identifier } : undefined,
    transaction: { protocol, requested_scopes: ["offline_access"] },
    refresh_token: protocol === "oauth2-refresh-token" ? { metadata } : undefined,
    user: { email_verified: verified },
  }, {
    access: { deny: () => { throw Error("denied"); } },
    refreshToken: { setMetadata: (key, value) => { metadata[key] = value; } },
    accessToken: { setCustomClaim: (key, value) => { result[key] = value; } },
  });
  return result;
}

test("only the FitHub API receives the verification flag", async () => {
  assert.deepEqual(await claims(undefined, true), {});
  assert.deepEqual(await claims("https://other.example", true), {});
});

test("login and renewal require a strict boolean and disclose no email address", async () => {
  for (const protocol of ["oidc-basic-profile", "oauth2-refresh-token"]) {
    for (const value of [true, false, undefined, 1, "true"]) {
      const result = await claims("https://api.fithub.test", value, protocol, { fithub_session: "existing" });
      assert.equal(result["https://api.fithub.test/email_verified"], value === true);
      assert.equal(Object.keys(result).length, 2);
    }
  }
});

test("logins are distinct and renewal cannot switch sessions", async () => {
  const api = "https://api.fithub.test";
  const key = api + "/session_id";
  const metadata = {};
  const first = await claims(api, true, undefined, metadata);
  assert.match(first[key], /^[0-9a-f-]{36}$/);
  assert.notEqual(first[key], (await claims(api, true))[key]);
  assert.equal(first[key], (await claims(api, true, "oauth2-refresh-token", metadata))[key]);
  await assert.rejects(claims(api, true, "oauth2-refresh-token"), /denied/);
});
