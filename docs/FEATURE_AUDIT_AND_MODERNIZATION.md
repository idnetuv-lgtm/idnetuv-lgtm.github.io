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
- `test.js`: dependency-free Node.js smoke tests for syntax, CSV safety, chart lifecycle, work-log guards, and launcher routes.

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
1. LinkedIn CSV/XLSX labels intentionally map generic fields `reach/likes/comments/shares/saves` to platform metrics (Impressions/Reactions/Comments/Reposts/Clicks). The UI labels confirm this mapping; keep the labels and mapping in sync during future changes.
2. Social JSON load merges data into `allData`; validation is now performed before mutation for combined-platform and legacy JSON structures.
3. CSV/XLSX imports depend on source-specific headers/date parsing and should report skipped rows and validation errors.
4. `requestAnimationFrame` glow loop now stops before chart early returns/replacements; visibility-aware pausing remains a follow-up.
5. Daily work-log cloud load/save now surfaces Supabase errors; an account with no cloud row preserves local data instead of replacing it with an empty array.
6. Local JSON work-log import now catches parse errors and validates the logs array, dates, activity, tags, and image attachments before replacement.
7. UI pages use inline handlers extensively, increasing CSP and maintainability constraints. The launcher was redesigned with an accessible instructions dialog and an entry card for LinkedIn.
8. `script.js` is a 3,234-line monolith; repeated DOM rendering and compatibility placeholders complicate testing.
9. A dependency-free smoke test suite now lives in `test.js`; broader import fixtures and browser-level tests remain follow-up work.
10. Data persistence is browser-local for social dashboards; cross-device sync/backup is not implemented there.

### Needs runtime/credentials or production data
- Supabase RLS policies and whether users can access only their own `worklogs`.
- OAuth callback configuration and live cloud round-trip.
- CSV/XLSX import correctness against real exported samples for each platform.
- Browser-level UI tests (mobile layout, empty states, large datasets, download flows).
- Extension paste payload compatibility against current extension version.
- Restore/undo integrity across mixed platform records.

## Additional risks identified during the functional audit

1. **Potential stored XSS in Daily Work Log:** activity HTML is inserted into the table and preview with `innerHTML`. Imported JSON or cloud data can carry markup; Quill editor output should be sanitized before it is rendered. Tags are also interpolated into markup and inline handlers.
2. **Local data is cleared on logout:** the signed-out auth callback calls `saveLogs([])`. This can discard unsynced local work; the behavior needs an explicit product decision (backup/confirm, separate per-user local storage, or intentional wipe).
3. **TikTok date ambiguity:** the importer assigns the current year to source values such as `February 20`. Imports covering a year boundary or historical exports can land on the wrong date.
4. **Instagram date assumptions:** the CSV parser assumes `MM/DD/YYYY` for `Waktu penerbitan` and uses a comma-delimited parser. Validate against current Meta exports and locale variants.
5. **LinkedIn import gap:** LinkedIn supports extension paste import but does not expose a dedicated CSV/XLSX importer, unlike Instagram and TikTok.
6. **Social insight storage is browser-local:** data is stored in `localStorage`, so it is not synced across devices and can be removed by browser data cleanup.
7. **Image storage pressure:** Daily Work Log compresses images but still stores them as data URLs inside the local JSON payload; large image sets can approach browser storage limits.

## Modernization principles
- Preserve existing `localStorage` keys and legacy JSON import format.
- Preserve generic internal post schema unless a migration is tested.
- Keep Instagram/TikTok/LinkedIn metric labels and mappings platform-specific.
- Keep Supabase URL/public anon key out of claims about privileged secrets; security depends on RLS.
- Never put service-role keys in browser code.
- Add safe parsing/validation before replacing live data.
- Release via PR from this branch; never update `main` directly.

## Planned phases
1. Address stored-HTML sanitization and logout data retention before broad rollout.
2. Stabilize data paths: validated social/work-log JSON import, CSV formula neutralization and BOM, object URL cleanup, resilient Supabase read errors.
3. Verify semantic mappings and platform-specific exports; confirm TikTok date handling and source-header compatibility against real exports.
4. Stabilize charts: cancel animation on teardown, respect reduced motion/page visibility, avoid duplicate listeners.
5. Improve launcher and shared design tokens without changing business workflows.
6. Expand tests for schema normalization, CSV generation, import parsing, engagement math, aggregation and history; run `node test.js` from a repository checkout.
7. Refactor shared script into modules only after test coverage, while retaining a compatibility facade for existing HTML.
8. Validate in browser on desktop/mobile and publish preview via PR only.

## Change log
- 2026-11-30: created isolated branch from baseline; no production files changed yet.

## Change log
- 2026-11-30: validated social JSON imports before mutation; hardened CSV exports with formula neutralization, UTF-8 BOM, and object-URL cleanup; fixed chart animation teardown on empty states.
- 2026-11-30: hardened Daily Work Log local JSON import and Supabase load/save error handling; preserves local work when the cloud account has no row.
- 2026-11-30: redesigned launcher and added a LinkedIn entry card; retained existing app routes and extension download target.

- 2026-11-30: removed three hidden legacy export controls that referenced an undefined `exportdc()` handler; replaced the obsolete one-off `test.js` with dependency-free smoke checks.

## Verification notes
- JavaScript syntax for the changed shared script and inline HTML scripts was parsed successfully during this work.
- CSV escaping was directly checked against quoted text, ordinary strings, numeric values, and a formula-injection payload.
- The Node.js smoke runner is committed as `test.js`; it still needs execution from a checked-out repository using `node test.js` before release.
- No authenticated browser session, live Supabase round-trip, real source CSV files, or browser device matrix was available here; those remain unverified.

- 2026-11-30: documented follow-up risks for stored HTML sanitization, logout data retention, TikTok/Instagram date parsing, missing LinkedIn CSV import, and browser storage limits.
