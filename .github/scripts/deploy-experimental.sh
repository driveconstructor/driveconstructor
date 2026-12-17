#!/usr/bin/env bash
# Deploys the current branch to https://driveconstructor-experimental.github.io/
# so a change can be reviewed before it is merged. Run it from a clean, pushed
# branch; it pushes with your own git credentials.
set -eu

cd "$(git rev-parse --show-toplevel)"

target=git@github.com:driveconstructor-experimental/driveconstructor-experimental.github.io.git
site=https://driveconstructor-experimental.github.io/
sha=$(git rev-parse HEAD)
branch=$(git branch --show-current)
branch=${branch:-$(git rev-parse --short HEAD)}

if [ -n "$(git status --porcelain)" ]; then
  echo "Commit your changes first: the demo must match a commit." >&2
  exit 1
fi

# the footer links to the commit, so reviewers must be able to find it
git fetch -q origin
if [ -z "$(git branch -r --contains "$sha")" ]; then
  echo "Push first: $sha is not on GitHub." >&2
  exit 1
fi

# on its own line, so a failing gh stops the script ("gh variable get" is
# missing from older gh versions)
feedback=$(gh variable list --json name,value \
  -q '.[] | select(.name == "FEEDBACK_FORM_URL") | .value')
if [ -z "$feedback" ]; then
  echo "Cannot read the FEEDBACK_FORM_URL repository variable." >&2
  exit 1
fi

# runs the unit tests too, so a failing branch is never published
GITHUB_SHA=$sha FEEDBACK_FORM_URL=$feedback npm run build

root=$(pwd)
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
git clone -q --depth 1 "$target" "$tmp/site"
cd "$tmp/site"
git rm -rqf --ignore-unmatch .
# keep the site's own workflows, if it has any
if git cat-file -e HEAD:.github 2>/dev/null; then
  git checkout HEAD -- .github
fi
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
