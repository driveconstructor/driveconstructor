#!/usr/bin/env bash
# Replaces the staging site with the new build (out/), but keeps the old files
# under _next/static for KEEP_DAYS days after the last deploy that had them.
# Their names carry a fingerprint of their content, so old and new files never
# clash. A tab opened before a deploy, or a page that a browser or GitHub's
# servers keep for up to 10 minutes, still asks for the old files; without
# them, pictures and code are missing until the page is reloaded. Production
# gets the files from here, and is updated less often: hence 90 days.
set -eu

keep_days=${KEEP_DAYS:-90}
# path and the date of the last deploy that had the file
manifest=.github/static-files.tsv

cd staging
today=$(date -u +%F)
cutoff=$(date -u -d "-$keep_days days" +%F)
previous=$(mktemp -d)
if [ -d _next/static ]; then
  cp -a _next/static "$previous/"
fi
if [ -f "$manifest" ]; then
  cp "$manifest" "$previous/manifest.tsv"
else
  : >"$previous/manifest.tsv"
fi

git rm -rfq .
git checkout HEAD -- .github
cp -r ../out/* .
touch .nojekyll

# the files of the new build get today's date; an old file keeps its date, or
# today's if it was deployed before there was a manifest
new=$(mktemp)
(find _next/static -type f 2>/dev/null || true) | sort >"$new"
kept=0
dropped=0
: >"$manifest"
if [ -d "$previous/static" ]; then
  while IFS= read -r file; do
    path=_next/${file#"$previous"/}
    if grep -qxF "$path" "$new"; then
      continue
    fi
    date=$(awk -F '\t' -v p="$path" '$1 == p { print $2 }' "$previous/manifest.tsv")
    date=${date:-$today}
    if [[ "$date" < "$cutoff" ]]; then
      dropped=$((dropped + 1))
      continue
    fi
    mkdir -p "$(dirname "$path")"
    cp -a "$file" "$path"
    printf '%s\t%s\n' "$path" "$date" >>"$manifest"
    kept=$((kept + 1))
  done < <(find "$previous/static" -type f | sort)
fi
awk -v d="$today" '{ print $0 "\t" d }' "$new" >>"$manifest"
sort -o "$manifest" "$manifest"
echo "Old static files: $kept kept, $dropped deleted (older than $keep_days days)"
rm -rf "$previous" "$new"

git config --local user.email "action@github.com"
git config --local user.name "GitHub Action"
git add -A
git commit -F-<<EOF2
${COMMIT_MESSAGE}

Reference: ${GITHUB_SHA}
EOF2
