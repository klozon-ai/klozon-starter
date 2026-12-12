import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { integrityFor, parseStarterRegistry } from "./contract.mjs";
import { packCorporateStandard, readTarEntries } from "./fixtures.mjs";

test("published tarball is self-contained and matches the curated integrity", (context) => {
  const temporary = mkdtempSync(join(tmpdir(), "klozon-starter-package-"));
  context.after(() => rmSync(temporary, { recursive: true, force: true }));
  const packed = packCorporateStandard(temporary);
  const registry = parseStarterRegistry(readFileSync(new URL("./starters.json", import.meta.url)));
  assert.equal(integrityFor(packed.data), registry.starters[0].integrity);

  const entries = readTarEntries(packed.data);
  assert.ok(entries.length > 40);
  for (const entry of entries) {
    assert.match(entry.name, /^package\//, entry.name);
    assert.ok(!entry.name.split("/").includes(".."), entry.name);
    assert.ok(["0", "\0", "5"].includes(entry.type), `${entry.type}: ${entry.name}`);
    assert.ok(!entry.name.includes("node_modules/"), entry.name);
    assert.ok(!entry.name.includes("/dist/"), entry.name);
    assert.ok(!entry.name.includes("/.astro/"), entry.name);
  }

  const names = new Set(entries.map((entry) => entry.name));
  for (const required of [
    "package/package.json",
    "package/template.yaml",
    "package/template.manifest.json",
    "package/astro/template.manifest.json",
    "package/astro/package.json",
    "package/astro/astro.config.mjs",
    "package/astro/src/styles/global.css",
    "package/astro/src/styles/tokens.css",
    "package/industries/corporate/industry.yaml",
    "package/industries/corporate/schemas/site_config.yaml",
    "package/industries/corporate/presets/corporate-showcase.yaml",
    "package/industries/corporate/views/top_products.sqlite.sql",
    "package/styles/editorial-light.yaml",
    "package/styles/minimal-light.yaml",
    "package/styles/corporate-blue.yaml",
  ]) {
    assert.ok(names.has(required), required);
  }

  const manifests = ["package/template.manifest.json", "package/astro/template.manifest.json"]
    .map((name) => entries.find((entry) => entry.name === name).content.toString("utf8"));
  assert.equal(manifests[0], manifests[1]);
  assert.equal(JSON.parse(manifests[0]).name, registry.starters[0].id);
  const template = entries.find((entry) => entry.name === "package/template.yaml").content.toString("utf8");
  assert.match(template, /engine: ">=0\.1\.0 <1\.0\.0"/);
  assert.match(template, /sdk: "0\.1\.0"/);
  assert.match(template, /leadForm: true/);

  // One version, declared everywhere. A stale copy here ships a package whose
  // manifest or template disagrees with the curated entry, which is exactly the
  // drift that `1.0.0` manifests caused before this guard existed.
  const version = registry.starters[0].version;
  const escaped = version.replace(/\./g, "\\.");
  const pkg = JSON.parse(entries.find((entry) => entry.name === "package/package.json").content.toString("utf8"));
  const framework = JSON.parse(entries.find((entry) => entry.name === "package/astro/package.json").content.toString("utf8"));
  assert.equal(pkg.version, version);
  assert.equal(framework.version, version);
  assert.equal(JSON.parse(manifests[0]).version, version);
  assert.match(template, new RegExp(`^version: ${escaped}$`, "m"));
  assert.match(template, new RegExp(`^\\s+version: ${escaped}$`, "m"));
});
