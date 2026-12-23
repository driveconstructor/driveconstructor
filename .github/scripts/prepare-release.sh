#!/usr/bin/env bash
# Prepares the production release: a branch on top of the production site with
# the staging site's files, for a pull request into production. Merging the
# staging repository directly would delete CNAME (the driveconstructor.com
# domain) and the code and pictures that pages opened before the release still
# ask for.
#
#   prepare-release.sh                           prepare and print a summary
#   prepare-release.sh --push <staging commit>   publish what was checked
set -eu

production=${PRODUCTION_REPO:-git@github.com:driveconstructor/driveconstructor.github.io.git}
staging=${STAGING_SITE_REPO:-https://github.com/driveconstructor-staging/driveconstructor-staging.github.io.git}
source_repo=driveconstructor/driveconstructor
keep_days=${KEEP_DAYS:-90}
# path and the date a file was last in use, as in update-staging.sh
manifest=.github/static-files.tsv
# the files of the build that this release puts live
live=.github/live-files.txt
today=$(date -u +%F)
cutoff=$(date -u -d "-$keep_days days" +%F)
branch=release/$today

push=
commit=
if [ $# -gt 0 ]; then
  if [ "$1" != "--push" ] || [ $# -ne 2 ]; then
    echo "Usage: $0 [--push <staging commit>]" >&2
    exit 1
  fi
  push=yes
  commit=$2
fi

work=$(mktemp -d)
git clone -q --depth 1 "$production" "$work/production"
git clone -q --depth 1 "$staging" "$work/staging"
if [ -n "$commit" ]; then
  # the commit that was checked, also when staging has moved on
  git -C "$work/staging" fetch -q --depth 1 origin "$commit"
  git -C "$work/staging" checkout -q FETCH_HEAD
fi
commit=$(git -C "$work/staging" rev-parse HEAD)
built_from=$(git -C "$work/staging" log -1 --format=%B | sed -n 's/^Reference: //p')
tests=$(gh run list -R "$source_repo" --commit "$built_from" --event push \
  --limit 1 --json conclusion -q '.[0].conclusion' || true)
newer=$(gh api "repos/$source_repo/compare/$built_from...main" \
  -q '.commits[] | select(.parents | length > 1) | "  " + (.commit.message | split("\n")[0])' ||
  echo "  unknown: cannot ask GitHub")

if [ -n "$push" ] && [ "$tests" != "success" ]; then
  echo "Not pushed: the build and tests of $built_from: ${tests:-unknown}." >&2
  exit 1
fi

cd "$work/production"
if [ ! -s CNAME ]; then
  echo "Production has no CNAME: check the site before releasing." >&2
  exit 1
fi
git checkout -q -b "$branch"
export LC_ALL=C
git ls-files _next/static >"$work/old-files"
# without a list, as before the first release made here, all files count as live
if [ -f "$live" ]; then cp "$live" "$work/old-live"; else cp "$work/old-files" "$work/old-live"; fi
if [ -f "$manifest" ]; then cp "$manifest" "$work/old-dates"; else : >"$work/old-dates"; fi

git rm -rfq .
git -C "$work/staging" archive HEAD | tar -x
git checkout HEAD -- CNAME
find _next/static -type f >"$work/new-files"
cp "$manifest" "$work/new-dates"
# staging dates the files of its current build with the day of the deploy
last=$(cut -f 2 "$manifest" | sort | tail -n 1)
awk -F '\t' -v d="$last" '$2 == d { print $1 }' "$manifest" | sort >"$live"

# Every static file gets the latest date it was in use on either site. The files
# of the build that is live until this release were in use until today.
awk -F '\t' -v today="$today" -v cutoff="$cutoff" -v restore="$work/restore" '
  function used(file, date) { if (date > dates[file]) dates[file] = date }
  FILENAME ~ /new-files$/ { present[$1] = 1; used($1, ""); next }
  FILENAME ~ /-dates$/ { used($1, $2); next }
  FILENAME ~ /old-live$/ { used($1, today); next }
  { known[$1] = 1 }
  END {
    for (file in dates) {
      date = dates[file] == "" ? today : dates[file]
      if (!(file in present)) {
        if (!(file in known) || date < cutoff) continue
        print file >restore
      }
      print file "\t" date
    }
  }' "$work/new-files" "$work/new-dates" "$work/old-dates" "$work/old-live" \
  "$work/old-files" | sort >"$manifest"
kept=0
if [ -s "$work/restore" ]; then
  git checkout -q HEAD --pathspec-from-file="$work/restore"
  kept=$(wc -l <"$work/restore")
fi

git add -A
# the dates in .github alone are no reason for a release
if git diff --cached --quiet -- . ':!.github'; then
  echo "Nothing to release: production already has staging's files."
  exit 0
fi
git commit -qm "Release $today" -m "Staging: $commit" -m "Reference: $built_from"

echo "Release branch: $work/production ($branch)"
echo "Staging commit: $commit"
echo "Built from:     $built_from (build and tests: ${tests:-unknown})"
echo "Merged to main later, NOT in this release:"
echo "${newer:-  nothing}"
echo "Domain: $(cat CNAME); old files kept that staging no longer has: $kept"
echo "Pages removed from production:"
removed=$(git diff --no-renames --diff-filter=D --name-only HEAD~1 HEAD -- '*.html')
echo "${removed:-  none}"

if [ -n "$push" ]; then
  git push -q origin "$branch"
  echo "Pushed $branch: open the pull request into production's main."
else
  echo "Not pushed. When this is right: $0 --push $commit"
fi
