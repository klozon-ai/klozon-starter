# Updating and distributing a starter

The default clients read the curated catalog from
`https://raw.githubusercontent.com/klozon-ai/klozon-releases/main/starters.json`.
Only `@klozon-ai/*` SDK packages are published to npm. Starters are distributed as
versioned HTTPS `.tgz` archives pinned by `sha256-...` integrity — no npm
publish is required. Local fixture tests publish neither resource, so use
`--starter-dir` or an explicit `--template` Other source for development.

## Distribution channel and `source` convention

A curated entry's `source` is any reachable HTTPS `.tgz` URL, for example:

```
https://raw.githubusercontent.com/klozon-ai/klozon-releases/main/artifacts/corporate-standard-<version>.tgz
```

Because `integrity` pins the tarball bytes (`sha256-...`), you can swap `source`
to any HTTPS host (GitHub raw, Releases, CDN, OSS, custom domain) without
changing client verification or recompiling `klz`. Version-pinned `npm:`
identifiers remain accepted by the contract parser for future compatibility.

Always make the target `.tgz` URL reachable **before** copying
`registry/starters.json` into `klozon-releases`, and retire an old archive
only after no registry entry references it.

## Runtime npm prerequisites

A starter package is not the only npm artifact a working site needs. The Astro
framework under `astro/` pins exact versions of `@klozon-ai/core` and
`@klozon-ai/astro`, and `klz init` does not rewrite those dependencies to local
paths. Publish in dependency order:

1. `@klozon-ai/core` plus the framework adapters (`@klozon-ai/astro`, `@klozon-ai/next`,
   `@klozon-ai/nuxt`, `@klozon-ai/svelte`);
2. `@klozon-ai/create-site`, whose curated registry mirrors this one;
3. `@klozon-ai/starter-corporate-standard`.

`klz init` still succeeds when a pinned SDK version is missing, but `pnpm install`
in the generated site cannot resolve `@klozon-ai/*`, so publish the SDK first.

Klozon starters are independently versioned npm packages. Publishing a frontend,
schema, preset, view, or style update does not require a CLI release. The official Corporate Standard source is `packages/corporate-standard/`. This
repository is the single source of truth; the Klozon engine repository contains
no starter copies or built-in fallback.

## Package contract

An npm tarball must contain one `package/` root with:

- `package.json`, using a unique package name and an exact semver version;
- `template.yaml`, with the starter ID, version, industry, framework directory,
  engine range, SDK version, styles, manifest path, and required capabilities;
- `template.manifest.json` at the package root, plus the framework manifest
  referenced by `template.yaml`;
- the complete framework implementation, including source, public assets,
  styles, package metadata, and TypeScript configuration;
- `industries/<name>/` with `industry.yaml`, schemas, presets, and named views;
- every declared style under `styles/`.

The two copies of `template.manifest.json` intentionally serve different
contracts: the root file is a fast, source-independent discovery entry, while
the framework file remains next to its implementation. Keep them identical.

### Declaration precedence

`template.manifest.json` may declare `engine`, `sdk` and `capabilities` at the
manifest level. The engine resolves each one as
`firstNonempty(manifest.<field>, framework.<field>)`, and falls back to
`template.yaml` capabilities only when the manifest declares none. A manifest
declaration therefore overrides the framework entry in `template.yaml`; declare
it in exactly one place to avoid ambiguity.

Capability and framework names are **data, not a whitelist**: the engine
validates them with `internal/naming.ValidIdentifier`
(`^[A-Za-z][A-Za-z0-9]*(?:[-_][A-Za-z0-9]+)*$`, 1-64 characters), and
`@klozon-ai/create-site` mirrors the same rule. Adding a new capability or
framework must not require an engine or CLI release. `capabilities` must be a
`name: boolean` mapping in both files — an array is rejected, because the engine
unmarshals it into `map[string]bool`.

Required capabilities are compatibility and UI declarations only. Publishing or
selecting a starter must not enable a capability, alter RBAC, create an Agent,
or grant a Token permission. The backend remains the authorization boundary.
Install scripts in a starter are not executed by Klozon's download/extract path.

Site rendering follows the same rule: `site_config.capabilities` is an open
`name: boolean` map. The Corporate Standard `getCapabilities()` keeps every
declared name, coerces it to a boolean, and applies template defaults only to the
four names it renders (`leadForm` defaults to `true`, the rest to `false`), so a
starter or site that introduces a new capability is not silently dropped by the
frontend.

## Verify and update

1. Edit the starter in `packages/corporate-standard/` directly.
2. Keep every version declaration aligned: `package.json`, `template.yaml`
   (both the starter `version` and `frameworks.<name>.version`), both
   `template.manifest.json` copies, and `dist/starters.json` (after packing).
   `registry/package.test.mjs` fails when any of them disagrees.
3. Run `./scripts/pack.sh` (or `./scripts/pack.sh --source <https-url>` when
   changing the hosting URL). It packs into
   `dist/artifacts/corporate-standard-<version>.tgz`, checks archive safety,
   computes `sha256-...`, and updates `dist/starters.json`.
4. Verify the contract and local HTTP download:

   ```sh
   pnpm --dir registry test
   pnpm --dir registry verify:http
   ```

5. If hosted outside this repo, upload the `.tgz` to the URL in
   `dist/starters.json` and confirm it is reachable. Never overwrite a
   released version URL with different bytes without updating `integrity`.
6. Copy `dist/starters.json` to the `klozon-releases` repository root and
   push to `main`. Clients pick up the update without a new CLI release.
   Other/community starters need no curated entry: users select `Other` and
   enter an HTTPS URL with a trusted `sha256-...` integrity value (or an npm
   identifier).

## Registry and fixture contract

The registry is intentionally compact: schema version 1, at most 64 KiB and 32
curated entries, unique IDs, and a default naming one curated ID. Each entry
includes `version`, `source`, `integrity`, `frameworks`, `styles`, `engine`,
`sdk`, and `capabilities`. Selection UI and `klz starter list` append `Other`
themselves; it is not stored in JSON. Other resolution bypasses the curated
registry entirely and uses the same artifact safety checks afterward.

Three independent implementations consume this contract — `registry/contract.mjs`,
the Go engine (`internal/starter/remote`) and `@klozon-ai/create-site` — and nothing
in the type system links them. `registry/parity.test.mjs` guards the shared
constants (64 KiB, 32 entries, schema version 1) and the declarative-name rule
against the sibling checkouts, skipping when they are absent. Run it with
`KLZ_ENGINE_REPO` / `KLZ_SDK_REPO` set to explicit paths in CI so a divergence
fails instead of silently skipping.

`registry/fixtures.mjs` generates the shared valid, tampered,
traversal, symlink, incompatible-engine, and missing-integrity fixtures. Its
`manifest.json` declares expected error codes and marks all six artifact cases
for both curated and Other sources. Registry-only size, duplicate-ID, and
unknown-schema-version cases are listed separately. Go and Node implementations
must consume this common contract and reject failures before creating a target
workspace. A fixture that is valid for one source is not a separate success
path: both sources converge on identical integrity and archive validation.
