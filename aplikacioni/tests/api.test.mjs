import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import test from "node:test";
import { fileURLToPath } from "node:url";

const baseUrl = "http://localhost:3005";
let server;

async function waitForServer() {
  for (let i = 0; i < 60; i += 1) {
    try {
      const response = await fetch(`${baseUrl}/api/udhetimet`, { cache: "no-store" });
      if (response.status >= 200 && response.status < 500) return;
    } catch {
      // The server is still starting.
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error("Serveri lokal nuk u nis.");
}

test.before(async () => {
  server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "dev", "-p", "3005"], {
    cwd: fileURLToPath(new URL("..", import.meta.url)),
    stdio: "ignore",
  });
  await waitForServer();
});

test.after(() => {
  if (server?.pid) {
    server.kill();
  }
});

test("ID e pavlefshme kthehet para leximit ose ruajtjes", async () => {
  const response = await fetch(`${baseUrl}/api/kerkesa/abc`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ veprimi: "prano", udhetariId: "123" }),
  });

  assert.equal(response.status, 400);
  assert.match(await response.text(), /pavlefshme/);
});

test("Pranimi pa sesion refuzohet", async () => {
  const response = await fetch(`${baseUrl}/api/kerkesa/2`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ veprimi: "prano", udhetariId: "123" }),
  });

  assert.equal(response.status, 401);
  assert.match(await response.text(), /hyr|kyç|sesion/i);
});

test("Kërkesa ose anulimi pa sesion refuzohet (veprim pa leje/sesion)", async () => {
  const response = await fetch(`${baseUrl}/api/kerkesa/2`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ veprimi: "kerkjo" }),
  });

  assert.equal(response.status, 401);
});

test("Veprim i panjohur pa sesion refuzohet me 401", async () => {
  const response = await fetch(`${baseUrl}/api/kerkesa/2`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ veprimi: "veprim_i_panjohur" }),
  });

  assert.equal(response.status, 401);
});
