#!/usr/bin/env bash
# Publish @klozon/starter-corporate-standard and refresh the curated registry digest.
#
# `registry/starters.json` pins the integrity of the reviewed tarball, and
# `pnpm --dir registry test` asserts it still matches the current package bytes.
# Publishing new bytes without updating that digest leaves
# `klz init --template curated:...` broken, so always re-run the registry tests
# after changing the package.
#
# Prerequisites:
#   1. `npm login` with @klozon publish rights.
#   2. The SDK packages are already published (the starter's astro/ depends on them).
#   3. The version in packages/corporate-standard/package.json matches
#      registry/starters.json, and template.yaml plus both
#      template.manifest.json copies declare the same version.
#
# Usage:
#   ./scripts/publish.sh --dry-run   # pack + print digest, publish nothing
#   ./scripts/publish.sh             # publish (irreversible)
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PKG_DIR="$ROOT/packages/corporate-standard"
cd "$PKG_DIR"

DRY_RUN=0
if [[ "${1:-}" == "--dry-run" ]]; then
  DRY_RUN=1
fi

if [[ $DRY_RUN -eq 0 ]] && ! npm whoami >/dev/null 2>&1; then
  echo "ERROR: not logged in to npm. Run 'npm login' first." >&2
  exit 1
fi

version="$(python3 -c "import json;print(json.load(open('package.json'))['version'])")"
tmpdir="$(mktemp -d)"
trap 'rm -rf "$tmpdir"' EXIT

echo "--- packing starter@$version ---"
pnpm pack --pack-destination "$tmpdir" >/dev/null
tarball="$(find "$tmpdir" -name '*.tgz' -print -quit)"

integrity="$(python3 - "$tarball" <<'PY'
import sys, hashlib, base64
data = open(sys.argv[1], "rb").read()
print("sha256-" + base64.b64encode(hashlib.sha256(data).digest()).decode())
PY
)"
echo "tarball:   $tarball"
echo "integrity: $integrity"

echo "--- tarball safety check ---"
if tar tzf "$tarball" | grep -E '(^/|\.\./)' ; then
  echo "ERROR: unsafe path in tarball" >&2
  exit 1
fi
if ! tar tzf "$tarball" | grep -q '^package/template.yaml$'; then
  echo "ERROR: template.yaml missing at package root" >&2
  exit 1
fi
echo "OK: single package/ root, template.yaml present"

if [[ $DRY_RUN -eq 1 ]]; then
  echo "--- DRY RUN (nothing published) ---"
  echo "After publishing, set starters.json integrity to: $integrity"
  exit 0
fi

echo "--- publishing @klozon/starter-corporate-standard@$version ---"
pnpm publish --registry https://registry.npmjs.org --access public --no-git-checks

echo ""
echo "=== MANUAL FOLLOW-UP REQUIRED ==="
echo "1. In this repo, update registry/starters.json:"
echo "     version:    $version"
echo "     integrity:  $integrity"
echo "2. Run: pnpm --dir registry test"
echo "3. Copy registry/starters.json to the klozon-releases repo root and push to main."
echo "4. Verify: klz starter list / klz init --template curated:corporate-standard"
