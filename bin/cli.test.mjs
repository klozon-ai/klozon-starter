import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, readdirSync, mkdirSync, writeFileSync, existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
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
    assert.match(readme, /klz site attach/);
    assert.match(readme, /klz doctor --intent build/);
    assert.match(readme, /klz check --profile release/);
    assert.match(readme, /klz doctor --intent operate/);
    assert.match(readme, /pnpm dev/);
    assert.match(readme, /npx skills add klozon-ai\/klozon-skills/);
    const yaml = readFileSync(join(dir, "template/template.yaml"), "utf8");
    assert.doesNotMatch(yaml, /(?:leadForm|aiSupport): true/);
    assert.match(yaml, /^name: demo-tpl$/m);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("npx CLI scaffolds unstyled blank template with --template blank", () => {
  const dir = mkdtempSync(join(tmpdir(), "klz-starter-blank-test-"));
  try {
    execFileSync(process.execPath, [cliPath, dir, "--template", "blank", "--name", "blank-site", "--force"], {
      stdio: "pipe",
    });
    assert.ok(existsSync(join(dir, "template/styles/unstyled.yaml")));
    assert.ok(!existsSync(join(dir, "template/astro/src/components/Header.astro")));
    assert.ok(!existsSync(join(dir, "template/astro/src/components/Footer.astro")));
    assert.ok(!existsSync(join(dir, "template/astro/src/components/ThemeToggle.tsx")));

    const css = readFileSync(join(dir, "template/astro/src/styles/global.css"), "utf8");
    assert.equal(css.trim(), '@import "tailwindcss";');

    const yaml = readFileSync(join(dir, "template/template.yaml"), "utf8");
    assert.doesNotMatch(yaml, /(?:leadForm|aiSupport): true/);
    assert.match(yaml, /^name: blank-site$/m);
    assert.match(yaml, /- unstyled/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("npx CLI rejects unknown template names", () => {
  const dir = mkdtempSync(join(tmpdir(), "klz-starter-unknown-test-"));
  try {
    assert.throws(
      () => execFileSync(process.execPath, [cliPath, dir, "--template", "unknown", "--force"], { stdio: "pipe" }),
      /Unknown template "unknown"/,
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("local scaffolding excludes private files and development output", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "klz-starter-local-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const source = join(dir, "templates/base/astro");
  const cli = join(dir, "bin/cli.mjs");
  mkdirSync(dirname(cli), { recursive: true });
  cpSync(cliPath, cli);
  mkdirSync(join(source, ".logs"), { recursive: true });
  const files = [".env", ".env.prod.local", ".npmrc", ".logs/debug.log", ".gitkeep"];
  for (const file of files) writeFileSync(join(source, file), "private");
  writeFileSync(join(source, "package.json"), "{}");
  const dest = join(dir, "new-site");
  execFileSync(process.execPath, [cli, dest]);
  assert.deepEqual(readdirSync(join(dest, "template/astro")), ["package.json"]);
});
