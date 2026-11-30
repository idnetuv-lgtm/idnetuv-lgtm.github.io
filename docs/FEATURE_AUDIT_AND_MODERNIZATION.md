# Feature Audit & Modernization Plan

> Scope: social insight dashboards (Instagram, TikTok, LinkedIn), import/export, charts, daily work log.
> Working branch: `feature/dashboard-modernization`
> Baseline: `c25ca21cc2e56674d130ddab84140c55c1756d45`
> Rule: do not commit to `main`, merge, or deploy production as part of this work.

## Repository inventory
- `index.html`: application launcher.
- `instagram.html`, `tiktok.html`, `linkedin.html`: platform-specific UI.
- `script.js`: shared application state, import/export, charting, filtering, edit flows, snapshots, history.
- `style.css`: shared dashboard styling.
- `Laporan_Harian.html`: work log editor, local storage, image attachments, JSON/XLSX export, Supabase OAuth/cloud sync.
- `test.js`: one-off CSV/XLSX inspection, not an automated test suite.

## Verified feature inventory
### Social dashboards
- Profile metrics and demographics; profile snapshots by month.
- Per-date multi-post records; create, edit, delete, move date.
- Hashtag extraction, tag cloud, tag filter/reset.
- Month filter, table sort, compact table, delete-by-month.
- Engagement rate, monthly reach/impressions, aggregate stats.
- Chart.js interactive chart: selected metrics, date range, post/day/week/month/year grouping, chart click/tooltip behavior, optional glow animation.
- Input from extension paste text.
- Instagram CSV/XLSX import and TikTok CSV/XLSX import.
- JSON combined export/import with legacy per-platform import support.
- Post CSV (all/filtered), profile CSV, multi-sheet XLSX export.
- Undo/redo history.

### Daily work log
- Create/edit/delete and preview work logs.
- Rich text editor (Quill), text search, status/platform/time filters, sort, pagination.
- Image attach via file selection, paste, and drag/drop; image preview/modal.
- Local JSON import/export and XLSX export.
- Google OAuth through Supabase; load/save `worklogs` rows.

## Findings requiring fixes or further verification
### Confirmed from source
1. LinkedIn CSV export header says Impressions/Reactions/Reposts/Clicks, but values are mapped from generic `reach/likes/shares/saves`; verify and correct semantic mapping before release.
2. Social JSON load merges data into `allData`; malformed input and schema validation need to be handled before mutation.
3. CSV/XLSX imports depend on source-specific headers/date parsing and should report skipped rows and validation errors.
4. `requestAnimationFrame` glow loop should stop when disabled, chart destroyed, page hidden, or chart replaced.
5. Daily work-log cloud load ignores Supabase query `error` and can report success with empty data on failure.
6. Local JSON work-log import uses unguarded JSON.parse and writes imported rows without validating schema.
7. UI pages use inline handlers extensively, increasing CSP and maintainability constraints.
8. `script.js` is a 3,234-line monolith; repeated DOM rendering and compatibility placeholders complicate testing.
9. `test.js` is a one-off file reader, not automated regression coverage.
10. Data persistence is browser-local for social dashboards; cross-device sync/backup is not implemented there.

### Needs runtime/credentials or production data
- Supabase RLS policies and whether users can access only their own `worklogs`.
- OAuth callback configuration and live cloud round-trip.
- CSV/XLSX import correctness against real exported samples for each platform.
- Browser-level UI tests (mobile layout, empty states, large datasets, download flows).
- Extension paste payload compatibility against current extension version.
- Restore/undo integrity across mixed platform records.

## Modernization principles
- Preserve existing `localStorage` keys and legacy JSON import format.
- Preserve generic internal post schema unless a migration is tested.
- Keep Instagram/TikTok/LinkedIn metric labels and mappings platform-specific.
- Keep Supabase URL/public anon key out of claims about privileged secrets; security depends on RLS.
- Never put service-role keys in browser code.
- Add safe parsing/validation before replacing live data.
- Release via PR from this branch; never update `main` directly.

## Planned phases
1. Stabilize data paths: validated JSON import, CSV escaping/BOM, object URL cleanup, resilient Supabase read errors.
2. Fix metric mappings: LinkedIn semantic mapping and platform-specific exports; verify TikTok field semantics.
3. Stabilize charts: cancel animation on teardown, respect reduced motion/page visibility, avoid duplicate listeners.
4. Improve launcher and shared design tokens without changing business workflows.
5. Add tests for schema normalization, CSV generation, import parsing, engagement math, aggregation and history.
6. Refactor shared script into modules only after test coverage, while retaining a compatibility facade for existing HTML.
7. Validate in browser on desktop/mobile and publish preview via PR only.

## Change log
- 2026-11-30: created isolated branch from baseline; no production files changed yet.
