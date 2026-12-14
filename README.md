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
- `artifacts/` — versioned `.tgz` archives served over HTTPS.
- `registry/` — curated catalog (`starters.json`), shared security fixtures, and
  the contract parser used by both the Go CLI and `@klozon/create-site`.
- `catalog.yaml` — default selection metadata.
- `scripts/pack.sh` — pack `.tgz` into `artifacts/`, run safety checks, compute
  the `sha256-...` digest, and update `registry/starters.json` (no npm publish).

## Update a starter

Only `@klozon/*` SDK packages are published to npm. Starters are distributed as
versioned HTTPS `.tgz` archives pinned by `sha256` integrity, so `source` can
point to any HTTPS host (GitHub raw, Releases, CDN, OSS, etc.).

```sh
./scripts/pack.sh --all
# Or pack a single starter / swap the hosting URL:
# ./scripts/pack.sh corporate-standard --source https://cdn.example.com/corporate-standard-1.1.0.tgz
pnpm --dir registry test
```

Copy `artifacts/*.tgz` to `klozon-releases/artifacts/` (or upload to the URL
configured in `registry/starters.json`), then copy `registry/starters.json` to
the root of `klozon-releases` and push so `klz` and `@klozon/create-site` pick
it up together.

## Consumers

- `klz init` / `klz starter list` — resolve curated or custom starters over npm
  or HTTPS with version and sha256 integrity locking.
- `@klozon/create-site` — frontend-only scaffolding against the same catalog.
