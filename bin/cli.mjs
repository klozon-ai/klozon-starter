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

const IGNORED_TEMPLATE_ENTRIES = new Set([
  "node_modules",
  "dist",
  "build",
  "out",
  ".astro",
  ".next",
  ".nuxt",
  ".output",
  ".svelte-kit",
  ".vite",
  ".turbo",
  ".parcel-cache",
  ".logs",
  ".DS_Store",
]);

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

const templateName = name || "base";
const readmeContent = `# ${templateName}

Klozon AI 模板工程（由 \`@klozon-ai/starter\` 生成）。

## 目录结构

- \`template/\`：Klozon 模板目录（含 \`template.yaml\`、\`template.manifest.json\`、\`styles/\` 与 \`astro/\` 前端代码）

> 以下两种使用方式**二选一**即可。请保持 \`template/\` 目录干净，不要在执行 \`klz init\` 前运行 \`pnpm install\`。

## 方式一：配合 \`klz\` CLI 使用（推荐）

如果你已经安装 \`klz\`，可以在当前目录直接基于此模板初始化完整站点工作区（包含数据库、API 与前端）：

\`\`\`bash
# 基于当前本地模板初始化完整站点工作区
klz init my-template --starter --starter-dir ./template

# 进入站点目录并启动前后端开发环境
cd my-template
klz dev
\`\`\`

> 若此前已在 \`template/astro\` 中运行过 \`pnpm install\`，请先执行 \`rm -rf template/astro/node_modules\` 清理软链接后再运行 \`klz init\`，否则会触发 \`UNSAFE_BUNDLE_LINK\` 校验错误。

常用模板校验与预览命令：

\`\`\`bash
# 预览当前模板
klz template preview ./template

# 校验模板清单与契约
klz template check ./template
\`\`\`

## 方式二：仅独立运行前端模板

如果不需要 \`klz\` 完整工作区，只想直接预览和开发前端页面：

\`\`\`bash
cd template/astro
pnpm install
pnpm dev
\`\`\`
`;

writeFileSync(resolve(dest, "README.md"), readmeContent, "utf8");

console.log(`Initialized Klozon AI base template at ${dest}`);
