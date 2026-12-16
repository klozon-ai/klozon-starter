#!/usr/bin/env bash
# Publish @klozon-ai/starter to npm.
#
# Usage:
#   ./scripts/publish-npm.sh --dry-run   # run checks and preview tarball without publishing
#   ./scripts/publish-npm.sh             # publish to npm and verify
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

DRY_RUN=0
if [[ "${1:-}" == "--dry-run" ]]; then
  DRY_RUN=1
elif [[ $# -gt 0 ]]; then
  echo "Usage: ./scripts/publish-npm.sh [--dry-run]" >&2
  exit 1
fi

REGISTRY="https://registry.npmjs.org/"
PKG_NAME="$(node -p "require('./package.json').name")"
VERSION="$(node -p "require('./package.json').version")"

echo "Target: $PKG_NAME@$VERSION"

# Run unit tests before packing or publishing.
npm test

if [[ $DRY_RUN -eq 1 ]]; then
  echo "--- DRY RUN (nothing will be published) ---"
  npm publish --dry-run --registry "$REGISTRY" --access public
  exit 0
fi

# Verify npm authentication before publishing.
if ! npm whoami --registry "$REGISTRY" >/dev/null 2>&1; then
  echo "ERROR: not logged in to npm. Run 'npm login --registry $REGISTRY' first." >&2
  exit 1
fi
echo "npm identity: $(npm whoami --registry "$REGISTRY")"

echo "--- publishing $PKG_NAME@$VERSION ---"
npm publish --registry "$REGISTRY" --access public

# Wait briefly for npm async package processing before verifying visibility.
published=""
for attempt in $(seq 1 10); do
  published="$(npm view "$PKG_NAME@$VERSION" version --registry "$REGISTRY" 2>/dev/null || true)"
  if [[ "$published" == "$VERSION" ]]; then
    break
  fi
  if [[ $attempt -lt 10 ]]; then
    echo "Waiting for npm index to propagate ($attempt/10)..."
    sleep 3
  fi
done

if [[ "$published" != "$VERSION" ]]; then
  echo "WARN: $PKG_NAME@$VERSION published, but registry metadata is still propagating. Check later with: npm view $PKG_NAME@$VERSION version" >&2
  exit 0
fi

echo "Verified $PKG_NAME@$published on npm."
