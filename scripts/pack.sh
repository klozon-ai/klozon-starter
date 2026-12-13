#!/usr/bin/env bash
# Pack @klozon/starter-corporate-standard into artifacts/ and refresh registry/starters.json.
#
# Starters are distributed as versioned HTTPS .tgz tarballs pinned by sha256
# integrity (no npm publish required). Only @klozon/* SDK packages are published
# to npm.
#
# Usage:
#   ./scripts/pack.sh
#   ./scripts/pack.sh --source https://cdn.example.com/corporate-standard-1.1.0.tgz
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PKG_DIR="$ROOT/packages/corporate-standard"
ARTIFACTS_DIR="$ROOT/artifacts"
REGISTRY_FILE="$ROOT/registry/starters.json"

SOURCE_OVERRIDE=""
while [[ $# -gt 0 ]]; do
  case "$1" in
    --source)
      SOURCE_OVERRIDE="${2:-}"
      shift 2
      ;;
    *)
      echo "ERROR: unknown argument: $1" >&2
      exit 1
      ;;
  esac
done

version="$(python3 -c "import json;print(json.load(open('$PKG_DIR/package.json'))['version'])")"
mkdir -p "$ARTIFACTS_DIR"
tmpdir="$(mktemp -d)"
trap 'rm -rf "$tmpdir"' EXIT

echo "--- packing corporate-standard@$version ---"
pnpm --dir "$PKG_DIR" pack --pack-destination "$tmpdir" >/dev/null
tarball="$(find "$tmpdir" -name '*.tgz' -print -quit)"

echo "--- tarball safety check ---"
if tar tzf "$tarball" | grep -E '(^/|\.\./)'; then
  echo "ERROR: unsafe path in tarball" >&2
  exit 1
fi
if ! tar tzf "$tarball" | grep -q '^package/template.yaml$'; then
  echo "ERROR: template.yaml missing at package root" >&2
  exit 1
fi

target="$ARTIFACTS_DIR/corporate-standard-$version.tgz"
mv -f "$tarball" "$target"

integrity="$(python3 - "$target" <<'PY'
import sys, hashlib, base64
data = open(sys.argv[1], "rb").read()
print("sha256-" + base64.b64encode(hashlib.sha256(data).digest()).decode())
PY
)"

python3 - "$REGISTRY_FILE" "$version" "$integrity" "$SOURCE_OVERRIDE" <<'PY'
import json, sys
path, version, integrity, source_override = sys.argv[1:]
with open(path, "r", encoding="utf-8") as f:
    data = json.load(f)
entry = data["starters"][0]
entry["version"] = version
entry["integrity"] = integrity
if source_override:
    entry["source"] = source_override
with open(path, "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
    f.write("\n")
PY

echo "artifact:  $target"
echo "version:   $version"
echo "integrity: $integrity"
echo "OK: updated registry/starters.json"
echo "Next:"
echo "  1. pnpm --dir registry test"
echo "  2. Upload $target to the URL declared in registry/starters.json (if changed)"
echo "  3. Copy registry/starters.json to klozon-releases/starters.json and push"
