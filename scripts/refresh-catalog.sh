#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
ref=$(git rev-parse HEAD)
if [ -n "$(git status --porcelain -- data src/data reports scripts)" ]; then
  echo "Save catalog changes before refreshing." >&2
  exit 1
fi
umask 077
root=$(pwd)
mkdir -p .catalog-runs
run=$(mktemp -d "$root/.catalog-runs/$(date +%Y%m%d-%H%M%S)-XXXXXX")
echo "Backup and logs: $run"
git archive -o "$run/before.tar" HEAD data scripts src/lib/difficulty.mjs src/data reports package.json
mkdir "$run/work"
tar -xf "$run/before.tar" -C "$run/work"
log="$run/refresh.log"
exec 3>&2
trap 'echo "Refresh stopped. Check $log" >&3' EXIT
export CATALOG_ROOT="$root"
cd "$run/work"
mkdir -p reports/snapshot/scripts reports/snapshot/data/imports
exec >>"$log" 2>&1
echo "$ref"
node --env-file-if-exists="$root/.env.local" scripts/collect-youtube-api.mjs --discover --all
node -e 'if(require("./reports/youtube-api-collection.json").remainingUncollected)process.exit(1)'
cp scripts/collect-piascore.mjs scripts/collect-public-catalog.mjs scripts/csv-utils.mjs reports/snapshot/scripts/
(
 cd reports/snapshot
 node scripts/collect-piascore.mjs --snapshot
 for service in kokomu mapianist mymusic5; do node scripts/collect-public-catalog.mjs "$service"; done
)
node scripts/check-mymusic.mjs
node scripts/check-seller-pages.mjs
node scripts/import-sheet-catalog.mjs
npm run validate:data
npm run catalog:youtube:reconcile
npm run catalog:group:validate
node scripts/catalog-diff.mjs "$ref"
node scripts/guard-refresh.mjs "$ref"
cd "$root"
test "$ref" = "$(git rev-parse HEAD)"
test -z "$(git status --porcelain -- data src/data reports scripts)"
git ls-files data/imports/youtube-channel-flat.json data/imports/youtube-descriptions.json data/arrangement-master.csv data/youtube-*.csv src/data reports > "$run/files"
while IFS= read -r path; do
  if ! cmp -s "$run/work/$path" "$path"; then
    cp "$run/work/$path" "$path.refresh"
    mv "$path.refresh" "$path"
  fi
done < "$run/files"
trap - EXIT
echo "Review reports/catalog-changes.csv and reports/catalog-review.csv" >&3
