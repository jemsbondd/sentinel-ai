import assert from "node:assert/strict";
import test from "node:test";
import { trustedAuthOrigin } from "../app/origin.ts";

test("auth allows HTTPS and default loopback HTTP", () => {
  assert.equal(trustedAuthOrigin("https://sentinel.test", "sentinel.test", true)?.protocol, "https:");
  assert.equal(trustedAuthOrigin("http://127.0.0.1:3000", "127.0.0.1:3000", false)?.protocol, "http:");
});

test("auth rejects missing, different or insecure origins", () => {
  for (const [origin, host, requireHttps] of [
    [null, "sentinel.test", false],
    ["null", "sentinel.test", false],
    ["https://other.test", "sentinel.test", false],
    ["http://localhost:3001", "localhost:3000", false],
    ["http://sentinel.test", "sentinel.test", false],
    ["http://localhost:3000", "localhost:3000", true],
  ]) {
    assert.equal(trustedAuthOrigin(origin, host, requireHttps), null);
  }
});
