# Publishing a starter

The default clients read this file from
`https://raw.githubusercontent.com/klozon-ai/klozon-releases/main/starters.json`.
Copy the reviewed `registry/starters.json` to the root of the
`klozon-releases` repository and publish it to `main` before announcing remote
init as available. Publish `@klozon/starter-corporate-standard` to npm with the
same version and digest. Until both are available, use `--starter-dir` or an
explicit `--template` Other source for development; local fixture tests do not
publish either resource.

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
`@klozon/create-site` mirrors the same rule. Adding a new capability or
framework must not require an engine or CLI release. `capabilities` must be a
`name: boolean` mapping in both files — an array is rejected, because the engine
unmarshals it into `map[string]bool`.

Required capabilities are compatibility and UI declarations only. Publishing or
selecting a starter must not enable a capability, alter RBAC, create an Agent,
or grant a Token permission. The backend remains the authorization boundary.
Install scripts in a starter are not executed by Klozon's download/extract path.

## Verify and publish

1. Edit the published package in `packages/corporate-standard/` directly. There
   are no secondary reference copies to synchronize.
2. Update the outer package, template, framework, industry, and style versions
   when their corresponding content changes. Keep the starter ID stable.
3. From the package directory, run `pnpm pack --pack-destination <empty-dir>`.
   Inspect the tarball for a single `package/` root, no absolute or `../` paths,
   no symbolic/hard links, no dependencies or build outputs, and all contract
   assets. Confirm `template.yaml` compatibility and capabilities are accurate.
4. Serve the tarball and registry from a local static HTTP directory and verify
   both download and SHA-256 integrity. The repository automates this check:

   ```sh
   pnpm --dir registry test
   pnpm --dir registry verify:http
   ```

   The verifier uses only temporary files and loopback HTTP; it does not publish.
5. Publish with an explicit npm registry and public access, for example
   `pnpm publish --registry https://registry.npmjs.org --access public`. npm
   versions are immutable. Never overwrite a released tarball or reuse its
   version for different bytes.
6. Resolve the published package metadata and confirm its exact version,
   tarball URL, and integrity. Then update `registry/starters.json`
   with the new version and digest. A local digest can be computed with:

   ```sh
   node -e 'const fs=require("fs"),c=require("crypto"); const b=fs.readFileSync(process.argv[1]); console.log(`sha256-${c.createHash("sha256").update(b).digest("base64")}`)' <tarball>
   ```

   Run the registry tests after this update. The committed curated digest pins
   the reviewed package artifact; local HTTP verification independently serves
   and validates the same bytes without relying on the committed digest.
7. Copy `starters.json` to the `klozon-releases` repository root and deploy it to `main`. Clients can then select
   the new curated version without a new CLI. Other/community starters need no
   curated entry: users select `Other` and enter their exact npm identifier, or
   an HTTPS URL together with a trusted `sha256-...` integrity value.

## Registry and fixture contract

The registry is intentionally compact: schema version 1, at most 64 KiB and 32
curated entries, unique IDs, and a default naming one curated ID. Each entry
includes `version`, `source`, `integrity`, `frameworks`, `styles`, `engine`,
`sdk`, and `capabilities`. Selection UI and `klz starter list` append `Other`
themselves; it is not stored in JSON. Other resolution bypasses the curated
registry entirely and uses the same artifact safety checks afterward.

Three independent implementations consume this contract — `registry/contract.mjs`,
the Go engine (`internal/starter/remote`) and `@klozon/create-site` — and nothing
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
