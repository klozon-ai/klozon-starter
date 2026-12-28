import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, readdirSync, mkdirSync, writeFileSync, existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const cliPath = resolve(here, "./cli.mjs");

function assertAstroContract(dir) {
  const template = join(dir, "template");
  const astro = join(template, "astro");
  const read = (path) => readFileSync(join(astro, path), "utf8");
  const { requires } = JSON.parse(readFileSync(join(template, "template.manifest.json"), "utf8"));
  assert.equal(requires.site_config.fields.tagline, "json");
  assert.equal(requires.site_config.fields.description, "json");
  const metadata = readFileSync(join(template, "template.yaml"), "utf8");
  const sdk = metadata.match(/^    sdk: "([0-9.]+)"$/m)?.[1];
  assert.match(metadata, /singleLocales: \[zh-CN, en\]/);
  assert.match(read("src/lib/i18n.ts"), /PUBLIC_SINGLE_LOCALE/);

  assert.ok(sdk, "template.yaml must pin an SDK version");
  const { dependencies } = JSON.parse(read("package.json"));
  const version = JSON.parse(readFileSync(join(here, "../package.json"), "utf8")).version;
  assert.equal(JSON.parse(read("package.json")).version, version);
  assert.ok(metadata.includes('engine: "='+version+'"'));
  assert.match(read("src/lib/seo.ts"), /process.env.PUBLIC_SITE_URL \|\| site/);
  const client=read("src/lib/klozon.ts");
  assert.match(client,/import.meta.env.DEV && process.env.KLOZON_MOCK === "1"/);
  assert.match(client,/PREVIEW_SCOPE_EXCLUDED/);
  assert.match(client,/error.status !== 404/);
  const lock = read("pnpm-lock.yaml");
  const workspace = read("pnpm-workspace.yaml");
  for (const name of ["@klozon-ai/astro", "@klozon-ai/core"]) {
    assert.equal(dependencies[name], sdk);
    assert.ok(lock.includes(`'${name}@${sdk}'`), name);
    assert.ok(workspace.includes(`'${name}@${sdk}'`), name);
  }
  for (const route of ["sitemap.xml", "sitemap-0.xml", "sitemap-index.xml"]) {
    assert.ok(existsSync(join(astro, "src/pages", route + ".ts")), route);
  }
  assert.ok(read("src/pages/robots.txt.ts").includes('"/sitemap.xml"'));
  assert.ok(read("src/pages/llms.txt.ts").includes('"/sitemap.xml"'));
}

test("npx CLI scaffolds base template and updates template.yaml name", () => {
  const dir = mkdtempSync(join(tmpdir(), "klz-starter-test-"));
  try {
    execFileSync(process.execPath, [cliPath, dir, "--name", "demo-tpl", "--force"], {
      stdio: "pipe",
    });
    assertAstroContract(dir);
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
    assert.match(readme, /klz dev --no-api/);
    assert.match(readme, /klz template check --manifest template\/template.manifest.json/);
    assert.doesNotMatch(readme, /pnpm dev|KLOZON_SITE=default/);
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
    assertAstroContract(dir);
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
