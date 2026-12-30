import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { once } from "node:events";
import { test } from "node:test";

test("protects identity and keeps access tokens server-side", { timeout: 20_000 }, async () => {
  const origin = "http://127.0.0.1:3011";
  const server = spawn(
    process.execPath,
    [
      createRequire(import.meta.url).resolve("next/dist/bin/next"),
      "start",
      "--hostname",
      "127.0.0.1",
      "--port",
      "3011",
    ],
    {
      cwd: new URL("../", import.meta.url),
      env: {
        ...process.env,
        FITHUB_API_URL: "http://127.0.0.1:8000",
        APP_BASE_URL: origin,
        AUTH0_AUDIENCE: "https://api.example.test",
        AUTH0_CLIENT_ID: "fithub-local-test",
        AUTH0_CLIENT_SECRET: "local-test-placeholder",
        AUTH0_DOMAIN: "example.test",
        AUTH0_SECRET: randomBytes(32).toString("hex"),
      },
      stdio: ["ignore", "pipe", "inherit"],
      windowsHide: true,
    },
  );
  try {
    let startup = "";
    for await (const chunk of server.stdout) {
      startup += chunk;
      if (startup.includes("Ready")) break;
    }
    assert.match(startup, /Ready/);

    const home = await fetch(origin);
    assert.equal(home.status, 200);
    assert.match(await home.text(), /Meu perfil/);

    const privatePage = await fetch(origin + "/perfil", { redirect: "manual" });
    assert.equal(privatePage.status, 307);
    assert.equal(privatePage.headers.get("location"), "/auth/login?returnTo=%2Fperfil");

    const isolation = await fetch(origin + "/isolation", { redirect: "manual" });
    assert.equal(isolation.status, 404);

    for (const options of [{}, { method: "POST", headers: { origin: "https://other.example" } }]) {
      assert.equal((await fetch(origin + "/auth/logout", options)).status, 403);
    }

    const tokenEndpoint = await fetch(origin + "/auth/access-token", { redirect: "manual" });
    assert.equal(tokenEndpoint.status, 404);
  } finally {
    if (server.exitCode === null && server.signalCode === null) {
      const stopped = once(server, "exit");
      server.kill();
      await stopped;
    }
  }
});

test("server sessions expire, isolate data and cannot be revived by late writes", async (t) => {
  const { SessionStore, inactivityDuration, absoluteDuration } = await import("../lib/sessions.ts");
  const store = new SessionStore();
  t.mock.timers.enable({ apis: ["Date"], now: 1000 });
  const session = { internal: { createdAt: 1 }, tokenSet: { accessToken: "test" } };
  await store.set("a", session);
  await store.set("b", session);
  (await store.get("a")).tokenSet.accessToken = "changed";
  assert.equal((await store.get("a")).tokenSet.accessToken, "test");
  await store.delete("a");
  assert.equal(await store.update("a", session), false);
  assert.equal(await store.get("a"), null);
  assert.ok(await store.get("b"));
  t.mock.timers.tick(inactivityDuration * 1000);
  assert.equal(await store.get("b"), null);
  await store.set("c", { ...session, internal: { createdAt: inactivityDuration + 2 - absoluteDuration } });
  t.mock.timers.tick(1000);
  assert.equal(await store.get("c"), null);
});

test("concurrent refresh and logout serialize even on failure", async () => {
  const { serialized } = await import("../lib/sessions.ts");
  const events = [];
  const refresh = serialized("a", async () => {
    events.push("refresh");
    await new Promise((done) => setImmediate(done));
    events.push("failed");
    throw Error("offline");
  });
  const logout = serialized("a", async () => events.push("logout"));
  await Promise.all([assert.rejects(refresh), logout]);
  assert.deepEqual(events, ["refresh", "failed", "logout"]);
});
