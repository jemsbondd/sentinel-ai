import assert from "node:assert/strict";
import test from "node:test";
import { setTimeout } from "node:timers/promises";

const api = process.env.API_URL ?? "http://127.0.0.1:8000";
const password = process.env.SMOKE_PASSWORD;

async function send(path, status, token, method = "GET", body) {
  const response = await fetch(api + path, {
    method, signal: AbortSignal.timeout(8000),
    headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  assert.equal(response.status, status, `${method} ${path}`);
  return response.json();
}

async function token(username) {
  return (await send("/auth/login", 200, "", "POST", { username, password })).access_token;
}

test("collector enforces opt-in, exact inventory allowlist, tenant RBAC and safe history", { skip: !password }, async () => {
  const admin = await token("smoke-user");
  const outsider = await token("smoke-user-other");
  const viewer = await token("smoke-viewer");
  const targets = [{ address: "192.0.2.4", protocol: "icmp" }, { address: "192.0.2.5", protocol: "snmpv3" }];
  const policy = { enabled: true, targets };
  assert.equal((await send("/collector", 200, admin)).enabled, false);
  await send("/collector", 403, viewer, "PUT", policy);
  await send("/collector/audit", 403, viewer);
  await send("/collector", 422, outsider, "PUT", policy);
  await send("/collector", 422, admin, "PUT", { enabled: true, targets: [] });
  await send("/collector", 422, admin, "PUT", { enabled: true, targets: [{ address: "192.0.2.0/24", protocol: "icmp" }] });
  const rejected = await send("/collector", 422, admin, "PUT", { ...policy, secret: "synthetic-do-not-echo" });
  assert.deepEqual(rejected, { detail: "Invalid collector policy" });
  await send("/collector", 200, admin, "PUT", policy);
  await send("/collector", 200, admin, "PUT", policy);
  assert.equal((await send("/collector/audit", 200, admin)).length, 1);
  assert.deepEqual(await send("/collector/audit", 200, outsider), []);
  await send("/monitoring/schedule", 200, admin, "PUT", { enabled: true, interval_seconds: 5 });
  try {
    let status;
    for (let attempt = 0; attempt < 40; attempt += 1) {
      status = await send("/collector", 200, admin);
      if (status.devices.filter(device => device.observed_at).length === 2) break;
      await setTimeout(500);
    }
    assert.equal(status.mode, "mock");
    assert.deepEqual(status.devices.filter(device => device.observed_at).map(device => ({
      address: device.address, protocol: device.protocol,
    })), targets);
    assert.deepEqual((await send("/collector", 200, outsider)).devices, []);
    assert.equal((await send("/collector", 200, viewer)).enabled, true);
    const asset = (await send("/assets?q=192.0.2.5", 200, admin))[0];
    const samples = await send("/assets/" + asset.id + "/history", 200, admin);
    assert.ok(samples.some(sample => sample.scheduled && sample.collector_protocol === "snmpv3"));
  } finally {
    await send("/monitoring/schedule", 200, admin, "PUT", { enabled: false, interval_seconds: 5 });
  }
});
