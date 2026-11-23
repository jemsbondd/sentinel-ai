import assert from "node:assert/strict";
import test from "node:test";
import { setTimeout } from "node:timers/promises";

const api = process.env.API_URL ?? "http://127.0.0.1:8000";
const password = process.env.SMOKE_PASSWORD;

async function request(path, status, token, method = "GET", body) {
  const response = await fetch(api + path, {
    method,
    signal: AbortSignal.timeout(8000),
    headers: { ...(token ? { Authorization: "Bearer " + token } : {}), "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  assert.equal(response.status, status, `${method} ${path}`);
  return response.json();
}

async function login(username) {
  return (await request("/auth/login", 200, null, "POST", { username, password })).access_token;
}

async function waitFor(read, predicate) {
  for (let i = 0; i < 40; i += 1) {
    const value = await read();
    if (predicate(value)) return value;
    await setTimeout(500);
  }
  assert.fail("Scheduled monitoring did not reach the expected state");
}

test("scheduled synthetic monitoring, deduplication, acknowledgement, recovery and tenant scope", { skip: !password }, async () => {
  const admin = await login("smoke-user");
  const outsider = await login("smoke-user-other");
  const viewer = await login("smoke-viewer");
  const enable = { enabled: true, interval_seconds: 5 };
  const disable = { ...enable, enabled: false };
  assert.equal((await request("/monitoring", 200, admin)).schedule, null);
  await request("/monitoring/schedule", 403, viewer, "PUT", enable);
  await request("/monitoring/schedule", 422, admin, "PUT", { ...enable, org_id: "spoofed" });
  const manual = await request("/assets", 201, outsider, "POST", {
    name: "Manual fixture address", address: "192.0.2.5", kind: "vm",
  });
  await request("/monitoring/schedule", 200, outsider, "PUT", enable);
  await request("/monitoring/schedule", 200, admin, "PUT", enable);
  try {
    const alerts = () => request("/monitoring/alerts", 200, admin);
    const fixtureAlert = (await waitFor(alerts, rows => rows.some(row => row.device_name === "Build VM")))
      .find(row => row.device_name === "Build VM");
    const path = "/monitoring/alerts/" + fixtureAlert.id;
    const history = () => request("/assets/" + fixtureAlert.asset_id + "/history", 200, admin);
    await request(path + "/acknowledge", 403, viewer, "POST");
    await request(path + "/acknowledge", 404, outsider, "POST");
    await request(path + "/events", 404, outsider);
    const ack = await request(path + "/acknowledge", 200, admin, "POST");
    assert.deepEqual(await request(path + "/acknowledge", 200, admin, "POST"), ack);
    assert.ok((await request(path + "/events", 200, viewer)).some(event => event.kind === "acknowledged" && event.actor_id));
    await waitFor(history, rows => rows.filter(row => row.scheduled && !row.reachable).length >= 2);
    const recovered = await waitFor(alerts, rows => rows.some(row => row.id === fixtureAlert.id && row.resolved_at));
    assert.equal(recovered.filter(row => row.device_name === "Build VM").length, 1);
    assert.deepEqual((await request(path + "/events", 200, admin)).map(event => event.kind),
      ["opened", "acknowledged", "recovered"]);
    assert.ok((await history()).some(row => row.scheduled && row.reachable));
    const other = await waitFor(() => request("/monitoring", 200, outsider), view => view.schedule?.last_run);
    assert.deepEqual(other.assets, []);
    assert.deepEqual(await request("/assets/" + manual.id + "/history", 200, outsider), []);
    assert.deepEqual(await request("/monitoring/alerts", 200, outsider), []);
    assert.equal((await request("/monitoring", 200, viewer)).role, "viewer");
  } finally {
    await request("/monitoring/schedule", 200, admin, "PUT", disable);
    await request("/monitoring/schedule", 200, outsider, "PUT", disable);
  }
});
