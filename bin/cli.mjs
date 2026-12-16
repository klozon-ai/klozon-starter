#!/usr/bin/env node
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const templateRoot = resolve(here, "../template");

function parseArgs(argv) {
  let target = ".";
  let name = "";
  let force = false;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--force" || arg === "-f") {
      force = true;
    } else if (arg === "--name" || arg === "-n") {
      name = argv[++i] ?? "";
    } else if (arg === "--help" || arg === "-h") {
      console.log("Usage: npx @klozon-ai/starter [target-dir] [--name <template-name>] [--force]");
      process.exit(0);
    } else if (!arg.startsWith("-")) {
      target = arg;
    }
  }
  return { target, name, force };
}

const { target, name, force } = parseArgs(process.argv.slice(2));
const dest = resolve(process.cwd(), target);

if (existsSync(dest) && readdirSync(dest).length > 0 && !force) {
  console.error(`Target directory is not empty: ${dest} (pass --force to overwrite)`);
  process.exit(1);
}

const IGNORED_TEMPLATE_ENTRIES = new Set(["node_modules", ".astro", ".logs", ".vite", ".DS_Store"]);

const templateDest = resolve(dest, "template");
mkdirSync(templateDest, { recursive: true });
cpSync(templateRoot, templateDest, {
  recursive: true,
  force: true,
  filter: (src) => !IGNORED_TEMPLATE_ENTRIES.has(basename(src)),
});

if (name) {
  const yamlPath = resolve(templateDest, "template.yaml");
  if (existsSync(yamlPath)) {
    const raw = readFileSync(yamlPath, "utf8");
    const updated = raw.replace(/^name:\s*.+$/m, `name: ${name}`);
    writeFileSync(yamlPath, updated, "utf8");
  }
}

console.log(`Initialized Klozon AI base template at ${dest}`);
