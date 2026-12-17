# klozon-starter

Minimal AI-ready base template starter for Klozon.

Includes:
- Astro + React + Tailwind CSS + Lucide icons
- `@klozon-ai/core` & `@klozon-ai/astro`
- Shared `BaseLayout` with Header, Footer, and flicker-free Dark Mode toggle
- Static ZH/EN routes (`/`, `/about`, `/en`, `/en/about`)
- SEO (`sitemap`, JSON-LD, OpenGraph, `hreflang`, `robots.txt`) & GEO (`llms.txt`)
- Dual-mode data loader (`KLOZON_BASE_URL` or Klozon `mock-data.json` fallback)

## Usage

```bash
# Default styled starter (base)
npx @klozon-ai/starter@latest my-template --name my-template

# Unstyled blank starter (no preset CSS, Header, Footer, or theme tokens)
npx @klozon-ai/starter@latest my-template --template blank --name my-template
```

This scaffolds the starter under `my-template/template/`, matching the `klz` workspace layout.

Industry templates have moved to `klozon-templates`.
