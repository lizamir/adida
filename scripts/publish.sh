#!/usr/bin/env bash
# Builds v3 and publishes it to https://lizhajage.co.il/adida/v3/ (gh-pages branch of lizamir/adida).
# Only the v3/ folder changes: v2 stays at /adida/. Note: publishing v2 with its own script
# (adida-site/scripts/publish.sh) force-pushes the branch and removes v3/ until this runs again.
set -euo pipefail
cd "$(dirname "$0")/.."
STATIC_BASE=/adida/v3 npm run build
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT
git clone -q --depth 1 -b gh-pages https://github.com/lizamir/adida.git "$TMP"
rm -rf "$TMP/v3"
cp -R out "$TMP/v3"
touch "$TMP/.nojekyll"
cd "$TMP"
git add -A
git -c user.name="$(git config user.name || echo lizamir)" commit -q -m "Deploy v3 $(date +%Y-%m-%d\ %H:%M)" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
git diff --stat HEAD~1 -- . ':!v3' 2>/dev/null || true
git push -q origin gh-pages
echo "Published to https://lizhajage.co.il/adida/v3/"
