#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
ref=$(git rev-parse HEAD)
if [ -n "$(git status --porcelain -- data src/data reports)" ]; then
  echo "Save catalog changes before refreshing." >&2
  exit 1
fi
mkdir -p reports/snapshot/scripts reports/snapshot/data/imports
log="reports/snapshot/$(date +%Y%m%d-%H%M%S).log"
exec >>"$log" 2>&1
echo "$ref"
node scripts/collect-youtube-api.mjs --discover --all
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
echo "Review reports/catalog-changes.csv and reports/catalog-review.csv"
