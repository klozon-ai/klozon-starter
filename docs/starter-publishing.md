# Starter release preparation

The npm package contains both base and blank. Its version, both template.yaml declarations per variant, both Astro package versions and both template manifests must match the target klz release. Pin the matching engine with an exact requirement. The SDK package versions are independent. Do not require consumers to clone a maintainer repository.

1. Review the target version with `node scripts/sync-version.mjs 1.3.1`. The command only writes when passed --write. Check the resulting diff, SDK dependencies and lockfiles.
2. Run `npm test`, `npm --prefix registry test`, `npm --prefix registry run verify:http` and `node scripts/verify-release.mjs 1.3.1`. The packed files must exclude private settings, package caches and build products.
3. Use `bash scripts/publish-npm.sh --dry-run` to preview. No login, remote tag synchronization, commit or publication is needed.
4. Test the npm artifact through an isolated registry with the matching CLI on PATH. The CLI repository supplies test-starter-runtime.py and test-databases.py. Validate single-language navigation, canonical URLs in Docker, missing-API behavior, restricted revision previews, SQLite, MySQL and PostgreSQL. The industry catalog has a separate artifact lifecycle in klozon-templates.
5. Keep the source and evidence for independent review. Publishing requires separate authorization. Never publish a package with an untested version or update tags during a preview.
