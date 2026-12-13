#!/usr/bin/env bash
# Deploys the current branch to https://driveconstructor-experimental.github.io/
# so a change can be reviewed before it is merged. Run it from the repository
# root with a clean working tree; it pushes with your own git credentials.
set -eu

target=git@github.com:driveconstructor-experimental/driveconstructor-experimental.github.io.git
site=https://driveconstructor-experimental.github.io/
branch=$(git branch --show-current)
sha=$(git rev-parse HEAD)

if [ -n "$(git status --porcelain)" ]; then
  echo "Commit your changes first: the demo must match a commit." >&2
  exit 1
fi

# runs the unit tests too, so a failing branch is never published
GITHUB_SHA=$sha FEEDBACK_FORM_URL=$(gh variable get FEEDBACK_FORM_URL) \
  npm run build

root=$(pwd)
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
git clone -q --depth 1 "$target" "$tmp/site"
cd "$tmp/site"
git rm -rqf .
git checkout HEAD -- .github
cp -r "$root/out/." .
touch .nojekyll
# keep demos out of search engines
printf 'User-agent: *\nDisallow: /\n' > robots.txt
git add -A
if git diff --cached --quiet; then
  echo "Nothing changed: $site already shows $sha"
  exit 0
fi
git commit -qm "Demo: $branch" -m "Reference: $sha"
git push -q
echo "Deployed $branch ($sha) to $site"
