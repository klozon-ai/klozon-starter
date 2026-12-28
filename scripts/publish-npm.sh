#!/usr/bin/env bash
# Default operation is a local validation. Only an explicitly approved, sealed .tgz may reach npm.
set -euo pipefail
cd "$(dirname "$0")/.."
version=$(node -p 'require("./package.json").version')
case "${1:---dry-run}" in
 --dry-run)
   node scripts/verify-release.mjs "$version"
   npm test
   npm --prefix registry test
   npm --prefix registry run verify:http
   npm pack --dry-run --ignore-scripts
   ;;
 --publish-sealed)
   artifacts="${2:?sealed artifact directory}"
   core="${3:?reviewed core checkout}"
   [[ "$artifacts" == /* && "$core" == /* && -z "$(git status --porcelain)" ]] || exit 2
   [[ "${KLZ_CONFIRM_NPM:-}" == "@klozon-ai/starter@$version" ]] || { echo "No npm publication approval"; exit 1; }
   python3 "$core/scripts/distribution.py" verify --dir "$artifacts" --evidence "${KLZ_RELEASE_EVIDENCE:?missing acceptance evidence}"
   [[ "$(git rev-parse HEAD)" == "$(node -p 'require(process.argv[1]).commits["klozon-starter"]' "$artifacts/release-manifest.json")" ]] || exit 1
   npm publish "$artifacts/starter/klozon-ai-starter-$version.tgz" --tag next --access public --ignore-scripts --registry=https://registry.npmjs.org/
   ;;
 *) echo "Use --dry-run to check the coordinated version, or --publish-sealed with approved artifacts." >&2; exit 2 ;;
esac
