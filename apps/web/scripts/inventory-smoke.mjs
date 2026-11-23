import assert from "node:assert/strict";
import test from "node:test";

const api = process.env.API_URL ?? "http://127.0.0.1:8000";
const password = process.env.SMOKE_PASSWORD;

async function request(path, code, options = {}) {
  const response = await fetch(api + path, { signal: AbortSignal.timeout(8000), ...options });
  assert.equal(response.status, code, `${options.method ?? "GET"} ${path}`);
  return code === 204 ? null : response.json();
}

function send(method, token, body) {
  return {
    method,
    headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  };
}

async function login(username) {
  const { access_token } = await request("/auth/login", 200, send("POST", "", { username, password }));
  return access_token;
}

test("inventory CRUD, organization isolation, RBAC and offline discovery", { skip: !password }, async () => {
  const admin = await login("smoke-user");
  const other = await login("smoke-user-other");
  const viewer = await login("smoke-viewer");
  const read = send("GET", admin);
  const payload = { name: "Synthetic backup server", address: "192.0.2.42", kind: "server" };
  const asset = await request("/assets", 201, send("POST", admin, payload));
  const path = "/assets/" + asset.id;
  assert.equal((await request(path, 200, read)).address, payload.address);
  assert.equal((await request("/assets?q=backup&kind=server&status=unknown", 200, read)).length, 1);
  await request("/assets", 409, send("POST", admin, payload));
  await request("/assets", 422, send("POST", admin, { ...payload, address: "not an address" }));
  await request("/assets", 422, send("POST", admin, { ...payload, org_id: "forbidden" }));
  await request(path, 404, send("GET", other));
  await request(path + "/history", 404, send("GET", other));
  await request(path, 404, send("PUT", other, payload));
  await request(path, 404, send("DELETE", other));
  await request(path, 200, send("GET", viewer));
  await request(path, 403, send("DELETE", viewer));
  await request("/discovery/audit", 403, send("GET", viewer));
  await request("/discovery", 403, send("POST", viewer, { cidr: "192.0.2.0/24" }));
  assert.equal((await request(path, 200, send("PUT", admin, { ...payload, name: "Updated backup" }))).name, "Updated backup");
  await request(path, 204, send("DELETE", admin));
  await request(path, 404, read);

  const discover = (body, code) => request("/discovery", code, send("POST", admin, body));
  const scope = { cidr: "192.0.2.0/24" };
  assert.equal((await discover(scope, 200)).matches.length, 6);
  assert.deepEqual(await request("/assets", 200, read), []);
  await discover({ cidr: "10.0.0.0/24", dry_run: false }, 422);
  await discover({ ...scope, dry_run: false }, 200);
  await discover({ ...scope, dry_run: false }, 200);
  const topology = await request("/topology", 200, read);
  assert.equal(topology.nodes.length, 6);
  assert.equal(topology.links.length, 5);
  assert.ok(topology.nodes.some((device) => !device.reachable));
  assert.equal((await request(`/assets/${topology.nodes[0].id}/history`, 200, read)).length, 2);
  assert.deepEqual((await request("/topology", 200, send("GET", other))).nodes, []);
  await discover(scope, 200);
  await discover(scope, 429);
  const audits = await request("/discovery/audit", 200, read);
  for (const outcome of ["limited", "denied", "imported", "preview"]) {
    assert.ok(audits.some((item) => item.outcome === outcome));
  }
});
