# klozon-starter

Base and blank start with lead forms and AI support disabled. Use `klz site attach` for a standalone template that needs a backend. Keep credentials in the backend environment.

The base and blank starters target operation contract 3. They do not install member or transaction services. Declare capabilities in the site and configure any required services separately.

Minimal AI-ready base template starter for Klozon.

Includes:
- Astro + React + Tailwind CSS + Lucide icons
- `@klozon-ai/core` & `@klozon-ai/astro`
- Shared `BaseLayout` with Header, Footer, and flicker-free Dark Mode toggle
- Server-rendered ZH/EN routes (`/`, `/about`, `/en`, `/en/about`)
- SEO (`sitemap`, JSON-LD, OpenGraph, `hreflang`, `robots.txt`) & GEO (`llms.txt`)
- With `KLOZON_BASE_URL` and `KLOZON_SITE`, both variants read published `site_config.brandName` and localized `page.content` for home and about via the SDK. Missing API records fail visibly. Without an API URL the preview uses `mock-data.json`.

## Usage

```bash
# Default styled starter (base)
npx @klozon-ai/starter@1.3.3 my-template --name my-template

# Unstyled blank starter (no preset CSS, Header, Footer, or theme tokens)
npx @klozon-ai/starter@1.3.3 my-template --template blank --name my-template
```

This scaffolds the starter under `my-template/template/`, matching the `klz` workspace layout.

## Create a site with the published Starter

Choose one variant. The CLI resolves the published package and records its source and version in `klozon.yaml`. Unpublished changes are unavailable through these commands.

```bash
klz new demo-base --starter base --format json
klz new demo-blank --starter blank --format json
```

From the generated site, run `klz doctor --intent build` and `klz dev`. Check the version actually installed. When verifying sitemap support, check that `/sitemap.xml` returns XML with canonical URLs. A 200 response containing the homepage is a failure.

## Single-language sites

With `features.singleLocale=1` and a published Starter declaring the selected language, use `klz new demo-zh --starter blank --locale zh-CN` or `klz new demo-en --starter base --locale en`. Each uses `/` and `/about`, with only the selected language in the sitemap. Omitting the flag retains bilingual routes. These minimal starters use their own page presets. Use an industry template for optional product, article and other business examples.

## Check the latest version

```bash
npm view @klozon-ai/starter version
```

Use `@1.3.3` in the `npx` commands above to scaffold with the latest published version.

## Agent Skills

Install Klozon official Agent Skills so AI coding assistants follow Klozon full-stack, growth, and orchestration workflows:

```bash
npx skills add klozon-ai/klozon-skills
```

- `klozon-fullstack`: site building, schema design, declarative routes, and release
- `klozon-growth`: content authoring, SEO/GEO, commerce, and analytics
- `klozon-orchestrator`: agent RBAC, governance, and MCP integration

Industry templates have moved to `klozon-templates`.

## Site handoff

Use `klz version --format json` to confirm the operation contract before using `klz doctor --intent build`. Starter schemas describe initial site content. They do not require project goal or task schemas. For a reviewed site use `klz check --profile release` before deployment. Run `klz doctor --intent operate` under the actual workflow runner only when enabling continuous operation.

## CLI 1.3.3 and template alignment

Use the installed `klz` from PATH for every site command, including dev, check, build, preview, MCP and Docker packaging. Keep private binaries, project launchers, developer paths and repository overrides outside the site. Verify `klz version --format json` and `klz doctor --intent build --format json`. The official base, blank and industry 1.3.3 templates require klz 1.3.3 exactly. The framework SDK packages have their own version (1.2.1). If the required release is unavailable, report it and stop. Preserve starter provenance and existing deploy settings. Treat deployment as a separate approved action.

## Official 1.3.3 installation

For a web workspace require Node.js 22.14+ (22.x) or 24.x, pnpm 10.28.2, and klz v1.3.3 on PATH. Verify the executable, version and operation contract before creating a site. A missing release is a blocker. Do not fall back to latest, a local template, an engine checkout, an old archive or a hand-written wrapper. Keep the official lockfile and use frozen dependency installs. Docker and database credentials are unnecessary for a default SQLite preview.

The CLI resolves @klozon-ai/starter@1.3.3 for base and blank and reads the v1.3.3 templates.json catalog for industry sites. The SDK has an independent version. Use the four Skills together for cross-role work. When only one is installed, ask for the missing role before following a cross-role reference. Do not substitute a relative path outside the installed skill set.
