import assert from "node:assert/strict";
import test from "node:test";

const api = process.env.API_URL ?? "http://127.0.0.1:8000";
const web = process.env.WEB_URL ?? "http://127.0.0.1:3000";

async function get(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
  assert.equal(response.status, 200, url);
  return response;
}

test("API liveness and real dependency readiness", async () => {
  assert.deepEqual(await (await get(api + "/health")).json(), { status: "ok" });
  assert.deepEqual(await (await get(api + "/health/ready")).json(), {
    status: "ready",
    checks: { postgres: "up", redis: "up" },
  });
});

test("dashboard identifies its demo data and exposes web health", async () => {
  assert.deepEqual(await (await get(web + "/health")).json(), { status: "ok" });
  const html = await (await get(web)).text();
  assert.match(html, /<h1>Infrastructure overview<\/h1>/);
  assert.match(html, /Demo data\. No live infrastructure is connected\./);
});
