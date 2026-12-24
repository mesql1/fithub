import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { once } from "node:events";
import { test } from "node:test";

test("protects identity and keeps access tokens server-side", { timeout: 20_000 }, async () => {
  const origin = "http://127.0.0.1:3011";
  const server = spawn(
    process.execPath,
    ["node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", "3011"],
    {
      env: {
        ...process.env,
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
    assert.match(await home.text(), /Verificar minha sessão/);

    const privatePage = await fetch(origin + "/identity", { redirect: "manual" });
    assert.equal(privatePage.status, 307);
    assert.equal(privatePage.headers.get("location"), "/auth/login?returnTo=%2Fidentity");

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
