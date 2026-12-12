import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { integrityFor, parseStarterRegistry, starterChoices } from "./contract.mjs";

const source = readFileSync(new URL("./starters.json", import.meta.url), "utf8");

test("curated registry exposes only the default starter and synthetic Other", () => {
  const registry = parseStarterRegistry(source);
  assert.deepEqual(starterChoices(registry), [
    { id: "corporate-standard", version: "1.0.0", default: true },
    { id: "Other", default: false },
  ]);
  assert.equal(registry.starters.some((starter) => starter.id === "Other"), false);
});

test("registry rejects payloads over the shared size limit", () => {
  const oversized = `${source.slice(0, -1)},"padding":"${"x".repeat(64 * 1024)}"}`;
  assert.throws(() => parseStarterRegistry(oversized), { code: "REGISTRY_TOO_LARGE" });
});

test("registry rejects duplicate IDs", () => {
  const registry = JSON.parse(source);
  registry.starters.push(registry.starters[0]);
  assert.throws(() => parseStarterRegistry(JSON.stringify(registry)), { code: "DUPLICATE_STARTER_ID" });
});

test("registry rejects unknown schema versions", () => {
  const registry = JSON.parse(source);
  registry.schemaVersion = 2;
  assert.throws(() => parseStarterRegistry(JSON.stringify(registry)), { code: "UNSUPPORTED_SCHEMA_VERSION" });
});

test("registry integrity matches its canonical pinned source contract", () => {
  const registry = parseStarterRegistry(source);
  assert.match(registry.starters[0].source, /^npm:@klozon\/starter-corporate-standard@1\.0\.0$/);
  assert.equal(integrityFor("test"), "sha256-n4bQgYhMfWWaL+qgxVrQFaO/TxsrC4Is0V1sFbDwCgg=");
});
