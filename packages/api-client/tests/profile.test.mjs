import assert from "node:assert/strict";
import test from "node:test";
import { profileClient, profileChanges } from "../src/index.ts";

test("stale forms only patch fields edited on this device", async () => {
  const original = { handle: "ana", display_name: "Ana", bio: "", timezone: "UTC", preferred_unit: "kg" };
  let stored = { ...original, id: "test", bio: "Updated elsewhere" };
  const sent = [];
  const api = profileClient(origin, "test", async (request) => {
    if (request.method === "GET") return Response.json(stored);
    const body = await request.json();
    sent.push(body);
    stored = { ...stored, ...body };
    return Response.json(stored);
  });
  const result = await api.edit(
    profileChanges(original, { ...original, preferred_unit: "lb", id: "ignored" }),
  );
  assert.deepEqual(sent, [{ preferred_unit: "lb", previous: { preferred_unit: "kg" } }]);
  assert.equal(result.profile.bio, "Updated elsewhere");
  assert.deepEqual(profileChanges(result.profile, { ...result.profile, bio: "" }), {
    bio: "",
    previous: { bio: "Updated elsewhere" },
  });
  assert.deepEqual(profileChanges(result.profile, result.profile), {});
  assert.deepEqual(await api.edit({}), result);
  assert.equal(sent.length, 1);
});

const origin = "http://127.0.0.1:8000";
test("distinguishes stale profile from handle conflict and preserves input on retry", async () => {
  const draft = { bio: "test", previous: { bio: "" } };
  const api = profileClient(origin, "test", async () =>
    Response.json({ code: "PROFILE_CHANGED" }, { status: 409 }),
  );
  assert.equal((await api.edit(draft)).state, "stale");
  const offline = profileClient(origin, "test", async () => {
    throw Error("offline");
  });
  assert.equal((await offline.edit(draft)).state, "failed");
  assert.deepEqual(draft, { bio: "test", previous: { bio: "" } });
});
const key = "ab27bd53-1fa4-4a45-b7f3-ead4b31d06ad";

test("refuses unsafe destinations before sending credentials", () => {
  for (const url of [
    "http://example.test",
    "https://user@example.test",
    "https://example.test/path",
    "//external",
  ]) {
    assert.throws(() => profileClient(url, "test"));
  }
  assert.throws(() => profileClient(origin, ""));
});

test("keeps authorization per client and preserves registration keys and empty bio", async () => {
  const seen = [];
  const transport = async (request) => {
    seen.push([
      request.method,
      new URL(request.url).pathname,
      request.headers.get("authorization"),
      request.headers.get("idempotency-key"),
      request.body ? await request.json() : null,
    ]);
    assert.equal(request.redirect, "error");
    assert.equal(request.cache, "no-store");
    return request.url.endsWith("/logout")
      ? new Response(null, { status: 204 })
      : Response.json({ id: "test" }, { status: request.method === "POST" ? 201 : 200 });
  };
  const a = profileClient(origin, "a", transport);
  const b = profileClient(origin, "b", transport);
  const data = { handle: "runner", display_name: "Ana" };
  await a.register(data, key);
  await a.register(data, key);
  await b.read();
  await a.edit({ bio: "" });
  assert.equal(await b.logout(), true);
  assert.deepEqual(seen, [
    ...Array(2).fill(["POST", "/api/v1/me", "Bearer a", key, data]),
    ["GET", "/api/v1/me", "Bearer b", null, null],
    ["PATCH", "/api/v1/me", "Bearer a", null, { bio: "" }],
    ["POST", "/api/v1/session/logout", "Bearer b", null, null],
  ]);
});

test("only PROFILE_NOT_FOUND enables registration and only on reads", async () => {
  for (const [status, code, state] of [
    [404, "PROFILE_NOT_FOUND", "missing"],
    [404, "OTHER", "failed"],
    [403, "EMAIL_VERIFICATION_REQUIRED", "unverified"],
    [403, "ACCOUNT_INACTIVE", "denied"],
    [401, "UNAUTHORIZED", "denied"],
    [409, "PROFILE_CONFLICT", "conflict"],
    [422, "INVALID_FIELD", "invalid"],
    [503, "AUTH_UNAVAILABLE", "failed"],
  ]) {
    const api = profileClient(origin, "test", async () => Response.json({ code }, { status }));
    assert.equal((await api.read()).state, state);
    assert.notEqual((await api.edit({})).state, "missing");
    assert.notEqual((await api.edit({ bio: "" })).state, "missing");
    assert.equal(await api.logout(), false);
  }
});

test("network errors hide transport details", async () => {
  const api = profileClient(origin, "test", async () => {
    throw Error("private");
  });
  assert.deepEqual(await api.read(), { state: "failed" });
  assert.equal(await api.logout(), false);
});
