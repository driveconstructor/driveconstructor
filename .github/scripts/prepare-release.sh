#!/usr/bin/env bash
# Prepares the production release: a branch on top of the production site with
# the staging site's files, for a pull request into production. Merging the
# staging repository directly would delete CNAME (the driveconstructor.com
# domain) and the code and pictures that pages opened before the release still
# ask for. Run without arguments to look at the branch first; --push
# publishes the branch, and the pull request is opened by hand.
set -eu

production=${PRODUCTION_REPO:-git@github.com:driveconstructor/driveconstructor.github.io.git}
staging=${STAGING_SITE_REPO:-https://github.com/driveconstructor-staging/driveconstructor-staging.github.io.git}
keep_days=${KEEP_DAYS:-90}
manifest=.github/static-files.tsv
today=$(date -u +%F)
cutoff=$(date -u -d "-$keep_days days" +%F)
branch=release/$today

work=$(mktemp -d)
git clone -q --depth 1 "$production" "$work/production"
git clone -q --depth 1 "$staging" "$work/staging"
source=$(git -C "$work/staging" rev-parse HEAD)

cd "$work/production"
if [ ! -s CNAME ]; then
  echo "Production has no CNAME: check the site before releasing." >&2
  exit 1
fi
git checkout -q -b "$branch"
git rm -rfq .
git -C "$work/staging" archive HEAD | tar -x
git checkout HEAD -- CNAME
[ -f "$manifest" ] || : >"$manifest"

# Production's own static files that staging no longer has. The files of the
# live build (the latest date in its manifest, or all without a manifest) are
# in use until this release, so they are kept from today; older ones keep
# their date.
old=$work/old.tsv
git show "HEAD:$manifest" >"$old" 2>/dev/null || : >"$old"
live=$(cut -f 2 "$old" | sort | tail -n 1)
kept=0
while IFS= read -r file; do
  if [ -e "$file" ]; then
    continue
  fi
  date=$(awk -F '\t' -v p="$file" '$1 == p { print $2 }' "$old")
  if [ -z "$date" ] || [ "$date" = "$live" ]; then
    date=$today
  fi
  if [[ "$date" < "$cutoff" ]]; then
    continue
  fi
  git checkout HEAD -- "$file"
  printf '%s\t%s\n' "$file" "$date" >>"$manifest"
  kept=$((kept + 1))
done < <(git -c core.quotePath=false ls-tree -r --name-only HEAD _next/static)
sort -o "$manifest" "$manifest"

git add -A
if git diff --cached --quiet; then
  echo "Nothing to release: production already has staging's files."
  exit 0
fi
git commit -qm "Release $today" -m "Staging: $source"

echo "Release branch: $work/production ($branch)"
echo "Staging commit: $source"
echo "Domain: $(cat CNAME); old static files kept: $kept"
echo "Pages removed from production:"
git -c core.quotePath=false diff --no-renames --diff-filter=D --name-only HEAD~1 HEAD -- '*.html' |
  sed 's/^/  /'

if [ "${1:-}" = "--push" ]; then
  git push -q origin "$branch"
  echo "Pushed $branch: open the pull request into production's main."
else
  echo "Not pushed. Run again with --push to publish the branch."
fi
