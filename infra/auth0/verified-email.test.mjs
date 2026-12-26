import assert from "node:assert/strict";
import test from "node:test";
import { onExecutePostLogin } from "./verified-email.js";

async function claims(identifier, verified, protocol = "oidc-basic-profile") {
  const result = {};
  await onExecutePostLogin({
    resource_server: identifier ? { identifier } : undefined,
    transaction: { protocol },
    user: { email_verified: verified },
  }, {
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
      assert.deepEqual(await claims("https://api.fithub.test", value, protocol), {
        "https://api.fithub.test/email_verified": value === true,
      });
    }
  }
});
