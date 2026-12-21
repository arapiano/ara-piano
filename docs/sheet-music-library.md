# ARA PIANO Sheet Music Library — Publication and data operations

## Publication status

The complete imported catalogue remains in the repository. The public Japanese and English views render only arrangements whose `publicationStatus` is `published`. Publication currently requires either an owner-curated arrangement override or an exact product URL confirmed in an ARA PIANO YouTube description. All other arrangements remain `review` and are listed in `reports/unpublished-arrangements.csv`.

Run `npm run catalog:youtube:reconcile` after an approved CSV correction. This rebuilds the grouped catalogue, the one-row-per-arrangement master, and `reports/publication-status.json`. Never change a review row to published solely because titles look similar.

## Search-first home and difficulty

The home search submits `q` to the locale-specific library. The three home difficulty links submit `level=beginner`, `level=intermediate`, or `level=advanced`. The library reads these parameters on load and applies the same client-side search and filters used on the library page.

When an exact linked YouTube video title contains an explicit `☆1`–`☆10` or `★1`–`★10`, the generated arrangement receives that star value. Stars 1–3 map to Beginner, 4–7 to Intermediate, and 8–10 to Advanced. If no explicit star exists, the existing verified difficulty is retained; no star value is inferred. Run `node scripts/build-song-library.mjs` and `node scripts/export-arrangement-master.mjs` after refreshing the cached YouTube data.

## YouTube-first reconciliation

`data/imports/youtube-descriptions.json` is a resumable snapshot of public ARA PIANO video metadata. `npm run catalog:youtube:reconcile` matches canonical product IDs in descriptions to source records, then rebuilds the Song → Arrangement → Listing library. Exact product URLs published together in one video description are treated as strong same-arrangement evidence; title similarity alone is never used for this automatic merge.

Generated, non-code correction surfaces are:

- `data/youtube-arrangement-overrides.csv` — records joined to a video-backed arrangement
- `data/youtube-song-overrides.csv` — records grouped into the same song by that evidence
- `data/youtube-listing-supplements.csv` — new product URLs confirmed in a matching video description
- `data/song-metadata-overrides.csv` — editorial song title, artist, composer, and aliases
- `data/arrangement-master.csv` — one review/export row per arrangement

Owner-curated rows in `data/arrangement-overrides.csv` and `data/song-group-overrides.csv` take precedence over generated rows. This keeps automatic refreshes reversible. To retry YouTube pages that were temporarily rate-limited, run `node scripts/collect-youtube-descriptions.mjs --retry-failed --delay=5000 --limit=20`, then reconcile again. Do not reduce the delay aggressively.

### Official YouTube Data API collection

Phase 2.6 uses the official YouTube Data API v3 rather than public watch-page requests. Create a restricted API key and save it only in the ignored local file `.env.local`:

```text
YOUTUBE_DATA_API_KEY=your_restricted_key
```

Run `npm run catalog:youtube:api-and-reconcile`. The collector sends only video IDs to `videos.list`, requests `part=snippet`, and uses batches of 50. It reads `data/imports/youtube-descriptions.json`, skips every successfully collected video by default, writes a checkpoint after every batch, and can resume after interruption. The remaining 613 videos therefore require about 13 `videos.list` calls. Use `npm run catalog:youtube:api -- --refresh-stale=30` when stored API metadata must be refreshed under the current YouTube API policies.

The key is never written to a report or console output. Restrict it in Google Cloud to the YouTube Data API v3 and, where practical, to the machine/server that runs the collector. Rotate it immediately if it is exposed. Official references: [videos.list](https://developers.google.com/youtube/v3/docs/videos/list), [quota calculator](https://developers.google.com/youtube/v3/determine_quota_cost), [API key best practices](https://cloud.google.com/docs/authentication/api-keys-best-practices), and [YouTube API policies](https://developers.google.com/youtube/terms/developer-policies).

After reconciliation, `reports/manual-review-phase2.6.csv` contains only ambiguous cases. A video description with multiple URLs from the same service is never auto-merged because those URLs can represent different versions. `reports/youtube-unmatched-videos.csv` contains descriptions whose sales URL does not match any existing product record. Resolve those rows through the CSV correction surfaces rather than changing application source code.

## Source of truth

`data/sheet-music-master.csv` is the editable master catalogue. `npm run catalog:import` converts it to the lossless arrangement/listing source `src/data/sheet-music.json`, then creates the grouped Song → Arrangement → Listing catalogue at `src/data/song-library.json`.

The pre-migration master is preserved at `data/backups/sheet-music-master-pre-phase2.2.csv`. Its SHA-256 is identical to the working master at migration time: `a257a58487d40bc16af093fb34f0b16ad96ab620b3ebd48db2585dde0506b037`.

Each row represents one arrangement. Different services for the same arrangement belong in that row's service URL columns. Different difficulty, arrangement, or length variants remain separate rows with permanent IDs.

## Song grouping and corrections

The generated library preserves all 808 source product records and all original 850 listing links. YouTube-confirmed supplemental URLs may increase the grouped listing count. Grouping normalizes Japanese/English typography, spacing, punctuation, common difficulty/version suffixes, and known artist aliases, but only merges automatically when exact sales URLs supply stronger evidence.

Explicit title metadata is also separated into arrangement attributes. For example, `半音下げ` / `Transposed` becomes `transposition: "down-semitone"`, independently from difficulty. The list UI only displays attributes that are supported by source data.

Manual corrections live in `data/song-group-overrides.csv`. Give multiple record IDs the same `song_id` to merge them; give a record its own `song_id` to split it. Run `npm run catalog:group` and `npm run catalog:group:validate` after editing. `reports/song-grouping-review.csv` lists groups requiring editorial review.

The Phase 2.3 overrides explicitly merge four confirmed `戦場のメリークリスマス` records despite one malformed artist value, and explicitly keep the choral `旅立ちの日に` separate from 川嶋あい's `旅立ちの日に…`.

## Arrangement merging and YouTube links

`data/arrangement-overrides.csv` is the non-code editing surface for Phase 2.4. Assign the same `arrangement_id` to owner-confirmed products that are the same arrangement. The optional `label_ja`, `label_en`, and `youtube_url` columns control the version button and the YouTube link. To split an arrangement, give its source rows different arrangement IDs. To move a listing, change the corresponding record's arrangement ID. Product URLs remain in the master CSV.

The confirmed `戦場のメリークリスマス` records are now two arrangements: standard early-intermediate and beginner/transposed/full-length. Both preserve their Piascore and kokomu links, and each has its matching YouTube video.

Run `npm run catalog:arrangements:review` to generate `reports/arrangement-merge-candidates.csv`. Candidates require matching evidence from at least two known arrangement attributes (or an identical YouTube video) and are never merged automatically.

All 808 legacy slugs remain generated and resolve through their owning Song. Canonical URLs use the representative Song slug.

## Locale and service policy

The shared catalogue is filtered at presentation time by `marketServices` in `src/lib/sheet-music.ts`:

- Japanese: YouTube first when present, then Piascore, mymusic5, kokomu, and mucome. Mapianist and Music Bells remain stored but hidden.
- English: only songs available from mymusic5 or Mapianist; YouTube first when present, then mymusic5 and Mapianist.

Unavailable services are never rendered. Add a future overseas store to the English priority array to make it eligible without splitting the database.

Unknown fields stay blank. The importer converts blanks to `null`, and the interface displays them as unverified rather than inventing values.

## Current catalogue snapshot

- 323 products from ARA PIANO's public Piascore publisher catalogue
- Complete public catalogues currently imported: kokomu 383 and Mapianist 134
- mymusic5: 10 server-readable products imported; its public profile displays 424 products and the visible pagination currently exposes 426 distinct links, which requires an official export to reconcile safely
- Cross-service automatic merges: kokomu 40 and Mapianist 2; every other public item remains a standalone record until its arrangement identity is confirmed
- mucome and Music Bells were not automatically collected because their terms or crawl rules do not permit the required automated catalogue retrieval

The candidate report is `reports/service-link-suggestions.csv`. Rows that require editorial confirmation are intentionally not applied automatically.

## Add or update a score

1. Open `data/sheet-music-master.csv` in Google Sheets, Numbers, or Excel.
2. Add one row for a new arrangement, or add service URLs to an existing arrangement.
3. Keep `id` and `slug` permanent and unique. Do not reuse an ID after publication.
4. Leave uncertain fields blank and set `verification_status` to `needs-review`.
5. Export UTF-8 CSV to the same path.
6. Run `npm run catalog:import`.
7. Run `npm run catalog:audit`, `npm run lint`, and `npm run build -- --webpack`.
8. Check `/sheet-music`, `/en/sheet-music`, and the affected detail pages.

For service data supplied separately, use `data/imports/service-links-template.csv`. Direct product URLs are preferred over shop or search-result URLs.

## Controlled fields

The accepted difficulty, keyboard, arrangement, length, genre, and occasion values are defined in `src/lib/sheet-music.ts` and checked by `scripts/validate-sheet-music.mjs`.

The `verification_status`, `review_fields`, and `source` columns preserve provenance and make incomplete records auditable. A record should be marked `verified` only after its score and direct purchase links have been checked.

## Commands

```text
npm run catalog:export          # JSON -> master CSV backup/export
npm run catalog:import          # master CSV -> JSON + validation
npm run catalog:audit           # service counts, review list, duplicates
npm run catalog:match           # create cross-service match suggestions
npm run catalog:match:apply     # apply only exact high-confidence matches
npm run catalog:integrate       # merge unique matches; keep all other public products separate
npm run catalog:group           # rebuild Song -> Arrangement -> Listing data
npm run catalog:group:validate  # prove that legacy slugs and every listing URL remain intact
npm run catalog:arrangements:review # non-destructive possible duplicate report
npm run catalog:youtube:reconcile # apply exact-URL YouTube evidence and rebuild
npm run catalog:youtube:api # fetch only missing video snippets through the official API
npm run catalog:youtube:api-and-reconcile # fetch, match, rebuild, and export the master
npm run catalog:arrangements:export # regenerate one-row-per-arrangement review CSV
npm run validate:data
npm run lint
npm run build -- --webpack
```

Collectors are deliberately separate and rate-limited. Run them only after reconfirming each service's current terms and crawl rules. Prefer creator-dashboard exports or owner-maintained data over public-page collection.

## Google Sheets workflow

Import `data/sheet-music-master.csv` into one Google Sheet and keep the column names unchanged. The sheet is the editing interface; the repository CSV remains the versioned input to the website. Download the sheet as CSV and replace the repository file before running `catalog:import`.

This avoids entering the same title and metadata once per service. Purchase URLs for Piascore, mymusic5, kokomu, Mapianist, mucome, and Music Bells live on the same row.

## Validation and reporting

`catalog:audit` writes:

- `reports/sheet-music-needs-review.csv`
- `reports/sheet-music-possible-duplicates.csv`
- `reports/service-catalog-status.csv`

The data validator rejects duplicate IDs/slugs, malformed direct URLs, unsupported controlled values, and records with no purchase URL. External HTTP link checks must use service-specific request limits and terms; they are not run automatically during builds.

Purchase links emit the browser event `ara:purchase-click` with `scoreId` and `service`. It is ready to connect to the site's approved analytics provider without changing the catalogue.

## Remaining inputs required for full coverage

To complete all services without unsafe scraping or false matches, export or copy the creator-owned product list for:

- mymusic5 (the public server-rendered profile exposes only the first page)
- mucome
- Music Bells
- any kokomu or Mapianist items that do not exactly match the Piascore title and credited artist

Minimum useful columns are `service`, `product_url`, `title`, and `artist`. Difficulty and arrangement make matching safer when a song has multiple versions. A matching title alone is never sufficient to merge two records.

## Scaling notes

The UI renders the first 40 matches and progressively reveals more, so hundreds of records do not create hundreds of DOM rows at once. Search remains client-side for immediate filtering. If the catalogue grows beyond a few thousand records, move the index to a generated compact search file or server-side endpoint while preserving the same CSV workflow and interface.
