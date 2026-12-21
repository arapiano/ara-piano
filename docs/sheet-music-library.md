# ARA PIANO Sheet Music Library — Phase 1

## Source of truth

`src/data/sheet-music.json` is the single source for the Japanese and English library. The list page, filters, detail routes, metadata, and sitemap are generated from this file.

The 12 initial records are a prototype set manually curated from ARA PIANO's public Piascore publisher page on 2026-10-24. Product titles, credited names, difficulty labels, and product URLs were checked against the visible listing. Keyboard size, arrangement category, length category, genre, occasion, and bilingual descriptions are prototype editorial classifications and must be reviewed against each score before production.

No automated scraping is used. Before any future automated import, confirm each service's current terms and API/export options. Prefer an official export, creator dashboard data, or an owner-maintained spreadsheet.

## Add or update a score

1. Open `src/data/sheet-music.json`.
2. Duplicate one record and give it a permanent, unique lowercase `slug`.
3. Fill both `ja` and `en` for title, artist, and features.
4. Add one or more direct product URLs under `purchaseLinks`.
5. Run `npm run validate:data`.
6. Run `npm run build` and check `/sheet-music`, `/en/sheet-music`, and the new detail routes.

Allowed Phase 1 values are defined in `src/lib/sheet-music.ts`. A future spreadsheet importer should emit the same JSON shape, which means the front end will not need to change as the catalogue grows.

## Recommended production workflow

- Maintain records in a shared spreadsheet with controlled dropdown values.
- Export/transform to `sheet-music.json` in CI.
- Reject duplicate slugs, missing translations, and invalid URLs with `validate:data`.
- Add a conservative scheduled link checker only after confirming the terms and acceptable request rate for each sales service.
- Keep product descriptions and YouTube description templates as derived outputs from the same data rather than separate manual copies.

## Phase 1 boundaries

Implemented: cross-language search, six filter groups, direct sales links, responsive list, detail template, related-score suggestions, metadata, hreflang/canonical, and sitemap generation.

Deferred until the core catalogue is verified: rankings, seasonal editorial features, analytics events, Search Console registration, automated external link checks, and production data import.
