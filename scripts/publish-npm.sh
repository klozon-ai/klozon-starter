#!/usr/bin/env bash
# Publish @klozon-ai/starter to npm with git tag-based semver bumping.
#
# Usage:
#   ./scripts/publish-npm.sh [patch|minor|major|x.y.z] [--dry-run] [-y|--yes]
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

REGISTRY="https://registry.npmjs.org/"
PKG_NAME="$(node -p "require('./package.json').name")"
PKG_VERSION="$(node -p "require('./package.json').version")"

DRY_RUN=0
AUTO_YES=0
BUMP="patch"
BUMP_SET=0
PREV_TAG=""
BASE_VERSION=""
NEXT_VERSION=""
NEXT_TAG=""
RELEASE_NOTES=""

usage() {
  cat <<'EOF'
Usage:
  ./scripts/publish-npm.sh [patch|minor|major|x.y.z] [OPTIONS]

Options:
  --dry-run   Run checks and preview release notes/tarball without publishing
  -y, --yes   Skip interactive publish confirmation
  -h, --help  Show this help message
EOF
}

parse_args() {
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --)
        shift
        ;;
      --dry-run)
        DRY_RUN=1
        shift
        ;;
      -y|--yes)
        AUTO_YES=1
        shift
        ;;
      -h|--help)
        usage
        exit 0
        ;;
      -*)
        echo "ERROR: unknown option: $1" >&2
        usage >&2
        exit 1
        ;;
      *)
        if [[ $BUMP_SET -eq 1 ]]; then
          echo "ERROR: unexpected argument: $1" >&2
          exit 1
        fi
        BUMP="$1"
        BUMP_SET=1
        shift
        ;;
    esac
  done
}

resolve_next_version() {
  if [[ $DRY_RUN -eq 0 && -n "$(git status --porcelain)" ]]; then
    echo "ERROR: git working tree is not clean. Commit or stash changes first." >&2
    exit 1
  fi

  # Best-effort tag sync so version calculation considers remote releases.
  git fetch --tags --quiet 2>/dev/null || true

  PREV_TAG="$(git tag -l 'v[0-9]*.[0-9]*.[0-9]*' --sort=-v:refname | head -n 1 || true)"
  if [[ -n "$PREV_TAG" ]]; then
    BASE_VERSION="${PREV_TAG#v}"
  else
    BASE_VERSION="$PKG_VERSION"
  fi

  NEXT_VERSION="$(node -e '
const [base, bump] = process.argv.slice(1);
if (/^\d+\.\d+\.\d+$/.test(bump)) {
  console.log(bump);
  process.exit(0);
}
const match = base.match(/^(\d+)\.(\d+)\.(\d+)$/);
if (!match) {
  console.error(`Invalid base semver: ${base}`);
  process.exit(1);
}
let [major, minor, patch] = match.slice(1).map(Number);
if (bump === "major") { major += 1; minor = 0; patch = 0; }
else if (bump === "minor") { minor += 1; patch = 0; }
else if (bump === "patch") { patch += 1; }
else {
  console.error(`Unsupported bump type: ${bump} (expected patch, minor, major, or x.y.z)`);
  process.exit(1);
}
console.log(`${major}.${minor}.${patch}`);
' "$BASE_VERSION" "$BUMP")"

  NEXT_TAG="v$NEXT_VERSION"
  if git rev-parse -q --verify "refs/tags/$NEXT_TAG" >/dev/null 2>&1; then
    echo "ERROR: tag $NEXT_TAG already exists." >&2
    exit 1
  fi
}

run_checks() {
  echo "==> Running pre-release checks (tests)"
  npm test

  # Warn if local build/install artifacts inside templates/ would be packed into npm.
  for astro_dir in "$ROOT"/templates/*/astro; do
    if [[ -d "$astro_dir/node_modules" || -d "$astro_dir/.astro" ]]; then
      echo "WARN: ${astro_dir#"$ROOT"/} contains local node_modules or .astro cache that may bloat the tarball." >&2
    fi
  done
}

build_release_notes() {
  local commits=""
  if [[ -n "$PREV_TAG" ]] && git rev-parse "$PREV_TAG" >/dev/null 2>&1; then
    commits="$(git log "${PREV_TAG}..HEAD" --pretty=format:"- %s (%h)" --no-merges | grep -v 'chore(release):' || true)"
  else
    commits="$(git log -n 20 --pretty=format:"- %s (%h)" --no-merges | grep -v 'chore(release):' || true)"
  fi

  if [[ -z "$commits" ]]; then
    commits="- Maintenance release and updates"
  fi
  RELEASE_NOTES="$commits"
}

preview_and_confirm() {
  build_release_notes

  echo ""
  echo "================ Release Preview ($NEXT_TAG) ================"
  echo "Package:      $PKG_NAME"
  echo "Base version: $BASE_VERSION (${PREV_TAG:-package.json})"
  echo "Next version: $NEXT_VERSION (tag: $NEXT_TAG)"
  echo ""
  echo "Changes:"
  echo "$RELEASE_NOTES"
  echo "============================================================="
  echo ""

  if [[ $DRY_RUN -eq 1 ]]; then
    echo "--- DRY RUN (nothing will be committed, tagged, or published) ---"
    npm publish --dry-run --registry "$REGISTRY" --access public
    exit 0
  fi

  if [[ $AUTO_YES -ne 1 ]]; then
    local confirm=""
    read -r -p "Create tag $NEXT_TAG and publish $PKG_NAME@$NEXT_VERSION to npm? [y/N] " confirm
    if [[ ! "$confirm" =~ ^[Yy]$ ]]; then
      echo "Release cancelled."
      exit 0
    fi
  fi
}

verify_npm_published() {
  local published=""
  for attempt in $(seq 1 10); do
    published="$(npm view "$PKG_NAME@$NEXT_VERSION" version --registry "$REGISTRY" 2>/dev/null || true)"
    if [[ "$published" == "$NEXT_VERSION" ]]; then
      echo "Verified $PKG_NAME@$published on npm and pushed tag $NEXT_TAG."
      return 0
    fi
    if [[ $attempt -lt 10 ]]; then
      echo "Waiting for npm index to propagate ($attempt/10)..."
      sleep 3
    fi
  done

  echo "WARN: $PKG_NAME@$NEXT_VERSION published, but registry metadata is still propagating. Check later with: npm view $PKG_NAME@$NEXT_VERSION version" >&2
}

publish_and_tag() {
  if ! npm whoami --registry "$REGISTRY" >/dev/null 2>&1; then
    echo "ERROR: not logged in to npm. Run 'npm login --registry $REGISTRY' first." >&2
    exit 1
  fi
  echo "npm identity: $(npm whoami --registry "$REGISTRY")"

  # Update version and publish first so failed npm publishes leave no local release commit/tag.
  if [[ "$PKG_VERSION" != "$NEXT_VERSION" ]]; then
    npm version "$NEXT_VERSION" --no-git-tag-version >/dev/null
  fi

  echo "--- publishing $PKG_NAME@$NEXT_VERSION ---"
  npm publish --registry "$REGISTRY" --access public

  # Commit package.json only when the version was updated in this run.
  if ! git diff --quiet -- package.json; then
    git add package.json
    git commit -m "chore(release): $NEXT_TAG"
  fi
  git tag -a "$NEXT_TAG" -m "Release $NEXT_TAG" -m "$RELEASE_NOTES"

  if git remote get-url origin >/dev/null 2>&1; then
    git push origin HEAD "$NEXT_TAG"
  fi

  verify_npm_published
}

main() {
  parse_args "$@"
  resolve_next_version
  run_checks
  preview_and_confirm
  publish_and_tag
}

main "$@"
