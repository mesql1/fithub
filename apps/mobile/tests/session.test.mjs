import assert from "node:assert/strict";
import test from "node:test";
import { restore, signOut } from "../lib/session.ts";

test("restoration requires credentials and requests a fresh access token", async () => {
  for (const [code, state] of [
    ["NO_CREDENTIALS", "anonymous"],
    ["NO_NETWORK", "unavailable"],
    [null, "active"],
  ]) {
    const result = await restore({
      async getCredentials(scope, ttl) {
        assert.equal(scope, undefined);
        assert.equal(ttl, 15);
        if (code) throw { code };
        return { accessToken: "renewed", refreshToken: "private" };
      },
    });
    assert.deepEqual(result, code ? { state } : { state, token: "renewed" });
  }
});

for (const failure of ["none", "read", "storage", "offline", "provider", "cancel"]) {
  test("logout clears private UI before remote calls: " + failure, async () => {
    const calls = [];
    function step(name) {
      calls.push(name);
      if (name === failure) throw Error("failed");
    }
    const result = await signOut(
      {
        credentialsManager: {
          async getCredentials() {
            step("read");
            return { accessToken: "first", refreshToken: "latest" };
          },
          async clearCredentials() {
            step("storage");
          },
        },
        auth: {
          async revoke({ refreshToken }) {
            assert.equal(refreshToken, "latest");
            step("provider");
          },
        },
        webAuth: {
          async clearSession() {
            step("cancel");
          },
        },
      },
      () => step("reset"),
      async (token) => {
        assert.equal(token, "first");
        step("offline");
        return true;
      },
    );
    assert.deepEqual(calls, [
      "reset",
      "read",
      "storage",
      ...(failure === "read" ? [] : ["offline", "provider"]),
      "cancel",
    ]);
    assert.equal(result, failure === "none" ? "complete" : failure === "storage" ? "storage" : "local");
  });
}
