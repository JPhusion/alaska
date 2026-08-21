#!/usr/bin/env bash
# One-shot deploy of the Alaska itinerary app to GitHub Pages.
# Usage: ./deploy.sh [repo-name]   (default: alaska)
set -euo pipefail
REPO="${1:-alaska}"
OWNER="$(gh api user --jq .login)"

if [ ! -d .git ]; then
  git init -b main
fi
git add -A
git commit -m "Alaska itinerary app" || echo "nothing new to commit"

if ! git remote get-url origin >/dev/null 2>&1; then
  gh repo create "$REPO" --public --source=. --remote=origin --push
else
  git push -u origin main
fi

gh api -X POST "repos/$OWNER/$REPO/pages" \
  -f 'source[branch]=main' -f 'source[path]=/' 2>/dev/null \
  || echo "Pages already enabled."

echo
echo "Pushed to https://github.com/$OWNER/$REPO"
echo "Now add this DNS record at Cloudflare, then give it ~15 min:"
echo "    CNAME   alaska   $OWNER.github.io   (DNS only / grey cloud)"
