# klozon-starter

Versioned, integrity-checked site starters for Klozon. This repository is the
single source of truth for published starter packages and the curated starter
catalog. It is independent of the Klozon engine repository.

## Layout

- `packages/` — starter packages (Astro frontend, industry contracts, styles,
  template manifest):
  - `packages/corporate-standard/` (default)
  - `packages/saas-landing/`
  - `packages/docs-blog/`
  - `packages/agency-services/`
  - `packages/topic-showcase/`
- `dist/` — uncommitted pack output (`starters.json` and `artifacts/*.tgz`).
- `registry/` — shared security fixtures and the contract parser used by both
  the Go CLI and `@klozon-ai/create-site`.
- `scripts/pack.sh` — pack `.tgz` into `dist/artifacts/`, run safety checks,
  compute the `sha256-...` digest, and update `dist/starters.json` (no npm publish).

## Update a starter

Only `@klozon-ai/*` SDK packages are published to npm. Starters are distributed as
versioned HTTPS `.tgz` archives pinned by `sha256` integrity, so `source` can
point to any HTTPS host (GitHub raw, Releases, CDN, OSS, etc.).

```sh
./scripts/pack.sh --all
# Or pack a single starter / swap the hosting URL:
# ./scripts/pack.sh corporate-standard --source https://cdn.example.com/corporate-standard-1.1.0.tgz
pnpm --dir registry test
```

Copy `dist/artifacts/*.tgz` to `klozon-releases/artifacts/` (or upload to the URL
configured in `dist/starters.json`), then copy `dist/starters.json` to
the root of `klozon-releases` and push so `klz` and `@klozon-ai/create-site` pick
it up together.

## Consumers

- `klz init` / `klz starter list` — resolve curated or custom starters over npm
  or HTTPS with version and sha256 integrity locking.
- `@klozon-ai/create-site` — frontend-only scaffolding against the same catalog.
