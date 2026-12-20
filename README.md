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
npx @klozon-ai/starter@latest my-template --name my-template

# Unstyled blank starter (no preset CSS, Header, Footer, or theme tokens)
npx @klozon-ai/starter@latest my-template --template blank --name my-template
```

This scaffolds the starter under `my-template/template/`, matching the `klz` workspace layout.

## Check the latest version

```bash
npm view @klozon-ai/starter version
```

Use `@latest` in the `npx` commands above to scaffold with the latest published version.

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
