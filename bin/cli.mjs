#!/usr/bin/env node
import { lstatSync, cpSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

// Map supported template variants to their source directories.
const TEMPLATE_DIRS = {
  base: resolve(here, "../templates/base"),
  blank: resolve(here, "../templates/blank"),
};

function parseArgs(argv) {
  let target = ".";
  let name = "";
  let template = "base";
  let force = false;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--force" || arg === "-f") {
      force = true;
    } else if (arg === "--name" || arg === "-n") {
      name = argv[++i] ?? "";
    } else if (arg === "--template" || arg === "-t") {
      template = argv[++i] ?? "";
    } else if (arg === "--help" || arg === "-h") {
      console.log("Usage: npx @klozon-ai/starter [target-dir] [--template <base|blank>] [--name <template-name>] [--force]");
      process.exit(0);
    } else if (!arg.startsWith("-")) {
      target = arg;
    }
  }
  return { target, name, template, force };
}

const { target, name, template, force } = parseArgs(process.argv.slice(2));
const templateRoot = TEMPLATE_DIRS[template];
if (!templateRoot) {
  console.error(`Unknown template "${template}". Available templates: ${Object.keys(TEMPLATE_DIRS).join(", ")}`);
  process.exit(1);
}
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
  ".git",
  ".history",
  ".wrangler",
  ".playwright-cli",
  ".npmrc",
  ".gitkeep",
  ".idea",
  ".vscode",
  ".logs",
  ".DS_Store",
]);

const templateDest = resolve(dest, "template");
mkdirSync(templateDest, { recursive: true });
cpSync(templateRoot, templateDest, {
  recursive: true,
  force: true,
  filter: (src) => !IGNORED_TEMPLATE_ENTRIES.has(basename(src)) && !basename(src).startsWith(".env") && !lstatSync(src).isSymbolicLink(),
});

if (name) {
  const yamlPath = resolve(templateDest, "template.yaml");
  if (existsSync(yamlPath)) {
    const raw = readFileSync(yamlPath, "utf8");
    const updated = raw.replace(/^name:\s*.+$/m, `name: ${name}`);
    writeFileSync(yamlPath, updated, "utf8");
  }
}

const templateName = name || template;
const readmeContent = `# ${templateName}

Klozon AI 模板工程（由 \`@klozon-ai/starter\` 生成）。

## 目录结构

- \`template/\`：Klozon 模板目录（含 \`template.yaml\`、\`template.manifest.json\`、\`styles/\` 与 \`astro/\` 前端代码）

## 方式一：就地接入 \`klz\` 服务端能力（推荐）

如果你已经安装 \`klz\`，可以在当前模板目录直接执行 \`klz site attach\` 进行服务化加强（保留当前 \`template/\`，就地补齐数据库、API、Schema 与鉴权配置）：

\`\`\`bash
# klz 1.3.1 · Node.js 22.14+ (22.x) 或 24.x · pnpm 10.28.2
klz version --format json
klz site attach
klz doctor --intent build --format json

# 直接启动前后端开发环境
klz dev
\`\`\`

常用模板校验与预览命令：

\`\`\`bash
# 构建后预览当前模板
klz template preview ./template

# 校验模板清单与契约
klz template check --dir ./template
# 接入后从站点根目录核对实际 Schema
klz template check --manifest template/template.manifest.json --format json
\`\`\`

接入后先用 klz site describe --format json 确认实际契约。基础包不预置岗位任务表。交接使用运行队列，不要为接单额外创建内容类型。发布前在已审阅的工作区执行 klz check --profile release，部署目标执行 klz doctor --intent deploy。需要持续运营时，再由执行身份使用 klz workflow check 和 klz doctor --intent operate，独立核验审批与接单情况。

## 方式二：仅独立运行前端模板

如果暂时不需要服务端能力，只想先开发和预览前端页面（后续随时可以回到项目根目录执行 \`klz site attach\` 接入服务端）：

\`\`\`bash
cd template
KLOZON_MOCK=1 klz dev --no-api
\`\`\`

## 安装 Klozon Skills（AI 辅助建站推荐）

在项目目录安装 Klozon 官方 Agent Skills 后，AI 助手（Claude Code、Cursor、Antigravity 等）即可自动按规范完成全栈建站、Schema 设计、路由扩展与部署：

\`\`\`bash
npx skills add klozon-ai/klozon-skills
\`\`\`

常用 Skill 分工：
- \`klozon-fullstack\`：建站、Schema 设计、业务路由、前后端集成与发布
- \`klozon-growth\`：内容发布、SEO/GEO、订单与数据统计
- \`klozon-orchestrator\`：Agent 权限治理与 MCP 集成
`;

writeFileSync(resolve(dest, "README.md"), readmeContent, "utf8");

console.log(`Initialized Klozon AI ${template} template at ${dest}`);
