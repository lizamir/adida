#!/usr/bin/env bash
# Builds the site and pushes dist/ to the gh-pages branch (GitHub Pages).
set -euo pipefail
cd "$(dirname "$0")/.."
npm run build
touch dist/.nojekyll
REMOTE=$(git remote get-url origin)
cd dist
rm -rf .git
git init -q -b gh-pages
git add -A
git commit -q -m "Deploy $(date +%Y-%m-%d\ %H:%M)"
git push -q -f "$REMOTE" gh-pages
rm -rf .git
echo "Published to gh-pages"
