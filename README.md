# klozon-starter

Versioned, integrity-checked site starters for Klozon. This repository is the
single source of truth for published starter packages and the curated starter
catalog. It is independent of the Klozon engine repository.

## Layout

- `packages/corporate-standard/` — npm-published starter package (Astro frontend,
  industry contracts, styles, template manifest).
- `registry/` — curated catalog (`starters.json`), shared security fixtures, and
  the contract parser used by both the Go CLI and `@klozon/create-site`.
- `catalog.yaml` — default selection metadata.
- `scripts/publish.sh` — pack, integrity check, publish, and catalog digest output.

## Publish a starter

```sh
pnpm --dir registry test
./scripts/publish.sh --dry-run
./scripts/publish.sh
```

Publishing prints the tarball integrity. Update `registry/starters.json` with the
new version and integrity, run the registry tests, then copy `registry/starters.json`
to the root of `klozon-releases` so the engine and `create-site` can discover it.

## Consumers

- `klz init` / `klz starter list` — resolve curated or custom starters over npm
  or HTTPS with version and sha256 integrity locking.
- `@klozon/create-site` — frontend-only scaffolding against the same catalog.
