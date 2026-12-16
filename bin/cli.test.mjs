import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const cliPath = resolve(here, "./cli.mjs");

test("npx CLI scaffolds base template and updates template.yaml name", () => {
  const dir = mkdtempSync(join(tmpdir(), "klz-starter-test-"));
  try {
    execFileSync(process.execPath, [cliPath, dir, "--name", "demo-tpl", "--force"], {
      stdio: "pipe",
    });
    assert.ok(existsSync(join(dir, "README.md")));
    assert.ok(existsSync(join(dir, "template/template.yaml")));
    assert.ok(existsSync(join(dir, "template/template.manifest.json")));
    assert.ok(existsSync(join(dir, "template/styles/default.yaml")));
    assert.ok(existsSync(join(dir, "template/astro/package.json")));
    assert.ok(existsSync(join(dir, "template/astro/pnpm-workspace.yaml")));
    assert.ok(!existsSync(join(dir, "template/astro/node_modules")));
    assert.ok(!existsSync(join(dir, "template/astro/.logs")));
    const readme = readFileSync(join(dir, "README.md"), "utf8");
    assert.match(readme, /klz starter setup/);
    assert.match(readme, /pnpm dev/);
    const yaml = readFileSync(join(dir, "template/template.yaml"), "utf8");
    assert.match(yaml, /^name: demo-tpl$/m);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
