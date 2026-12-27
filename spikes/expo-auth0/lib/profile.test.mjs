import test from "node:test";
import assert from "node:assert/strict";
import { apiOrigin, logout, profileStatus } from "./profile.ts";

delete process.env.EXPO_PUBLIC_API_ORIGIN;

test("only loopback by default or an explicit HTTPS origin", () => {
  assert.equal(apiOrigin("https://api.example.org"), "https://api.example.org");
  for (const value of ["http://192.168.0.1", "https://example.org/path", "https://user@example.org"]) {
    assert.throws(() => apiOrigin(value));
  }
});

for (const [status, code, expected] of [
  [200, undefined, "failed"],
  [404, "PROFILE_NOT_FOUND", "missing"],
  [404, "NOT_FOUND", "failed"],
  [401, "INVALID_TOKEN", "denied"],
  [403, "FORBIDDEN", "denied"],
  [403, "EMAIL_VERIFICATION_REQUIRED", "unverified"],
  [503, "UNAVAILABLE", "failed"],
]) {
  test(`GET /me ${status} ${code ?? ""}`, async () => {
    let request;
    const result = await profileStatus("test-only", async (input) => {
      request = input;
      return Response.json({ code }, { status });
    });
    assert.equal(request.method, "GET");
    assert.equal(request.url, "http://127.0.0.1:8000/api/v1/me");
    assert.equal(request.headers.get("Authorization"), "Bearer test-only");
    assert.equal(result, expected);
  });
}

test("network errors do not expose details", async () => {
  assert.equal(await profileStatus("test-only", async () => {
    throw new Error("private");
  }), "failed");
});

test("edit sends only the bio and checks ownership of the result", async () => {
  for (const id of ["owner", "other"]) {
    let body;
    const result = await profileStatus("test-only", async (request) => {
      body = await request.json();
      return Response.json({ id, handle: "probe", ...body });
    }, "owner");
    assert.deepEqual(body, { bio: "Edição confirmada pelo Android" });
    assert.deepEqual(result, id === "owner" ? { id, handle: "probe", ...body } : "failed");
  }
});

test("read returns only fields needed for comparison", async () => {
  const profile = { id: "owner", handle: "probe", bio: "" };
  const result = await profileStatus("test-only", async () =>
    Response.json({ ...profile, timezone: "UTC" }));
  assert.deepEqual(result, profile);
});

for (const failure of ["none", "offline", "cancel", "expired", "storage", "provider"]) {
  test("logout clears the previous profile first: " + failure, async () => {
    const events = [];
    const result = await logout({
      credentialsManager: {
        async getCredentials() {
          events.push("read");
          if (failure === "expired") throw Error();
          return { accessToken: "first", refreshToken: "rotated" };
        },
        async clearCredentials() {
          events.push("clear");
          if (failure === "storage") throw Error();
        },
      },
      auth: { async revoke({ refreshToken }) {
        events.push("provider");
        assert.equal(refreshToken, "rotated");
        if (failure === "provider") throw Error();
      } },
      webAuth: { async clearSession() {
        events.push("browser");
        if (failure === "cancel") throw Error();
      } },
    }, () => events.push("reset"), async request => {
      events.push("revoke");
      assert.equal(request.method, "POST");
      assert.equal(request.url, "http://127.0.0.1:8000/api/v1/session/logout");
      assert.equal(request.headers.get("authorization"), "Bearer first");
      if (failure === "offline") throw Error();
      return new Response(null, { status: 204 });
    });
    assert.deepEqual(events, ["reset", "read", "clear", ...(failure === "expired" ? [] : ["revoke", "provider"]), "browser"]);
    assert.deepEqual(result, {
      cleared: failure !== "storage",
      revoked: !["expired", "offline", "provider"].includes(failure),
      closed: failure !== "cancel",
    });
  });
}
