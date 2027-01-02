# Returning to the project

This is an independent scorecard of Ray Kurzweil forecasts. The public reading experience starts with capability and adoption across three readings, then lets readers inspect individual judgments without leaving the comparison. The sortable ledger is a secondary research view. Keep the interface calm and the prose concrete.

## Start here

1. Read the README and inspect `git status` before changing anything.
2. Run `npm ci` with Node 22+; Python 3 is also needed by the importer.
3. Run `npm run check`, then `npm run dev` for local editing.
4. For public-site packaging, use [STATIC_EXPORT.md](STATIC_EXPORT.md). GitHub Actions validates pull requests and publishes successful builds on `main` directly to GitHub Pages.

No credentials, database or backend service are required. All fonts are local. `package-lock.json` is authoritative for dependency installation. Tests use an installed Chromium (`npx playwright install chromium` or `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`).

## What the numbers mean

The active release is v0.6. The last full audit was **October 15, 2026**. The **January 2, 2027** update covers K036 alone. The collection includes 81 curated forecast versions and retains 88 original intake records as history. The 2026-10-18 supplement adds citation locators and corroborating sources without changing verdicts.

Under the default Balanced reading, 65 forecasts have passed their deadlines, with 18 on time, 11 late, 21 partial and 15 missed. The remaining 16 have upcoming deadlines (14) or are undated (2). Fully realized means on time plus late. Partial outcomes earn no fractional credit. These results describe the selected collection.

Literal, Balanced, and Charitable use the same 65 due records in v0.6. K036 counts as Partial across readings after the December 31, 2026 deadline. The Story uses the selected reading's eligible records and discards old Story `cohort` parameters. The methodology comparison uses the intersection of eligible records across all readings. Do not silently change denominators or replace original deadlines with later forecast versions.

## Where to work

| Concern                                     | Entry point                                                                     |
| ------------------------------------------- | ------------------------------------------------------------------------------- |
| Story, outcome summaries, examples          | `src/app/page.tsx`                                                              |
| Capability and adoption comparison          | `src/components/capability-adoption.tsx` |
| Static ledger text and cited passages       | `src/components/forecast-index.tsx`, `forecast-excerpt.tsx`, `src/lib/attribution.ts` |
| Expandable field comparison                 | `src/components/category-explorer.tsx`                                          |
| Optional collection breakdowns              | `src/components/group-analysis.tsx`, `src/lib/collection-breakdown.ts`          |
| Ledger and URL filters                      | `src/components/scorecard.tsx`                                                  |
| Evidence drawer, focus and browser history  | `src/components/evidence-panel.tsx`, `evidence-link.tsx`, `evidence-dialog.tsx` |
| Summary data projected into the drawer      | `src/lib/evidence-summary.ts`                                                   |
| Production analytics and share card         | `src/components/page-views.tsx`, `src/app/share-card.png/route.tsx`             |
| Static summary endpoint                     | `src/app/evidence/[id]/summary.json/route.ts`                                   |
| Local curated record pages and history      | `src/app/predictions/[id]/page.tsx`                                             |
| Navigation and author CTAs                  | `src/components/navigation.tsx`, `src/app/layout.tsx`                           |
| Visual styles                               | `src/app/globals.css`                                                           |
| Eligibility and metrics                     | `src/lib/scoring.ts`                                                            |
| Record/source joins and coverage            | `src/lib/data.ts`                                                               |
| Evidence schemas and adaptation             | `src/lib/evidence-model.ts`, `src/lib/evidence.ts`                              |
| Import, integrity and release checks        | `scripts/import-data.ts`, `scripts/validate-data.ts`                            |
| Hosting location, public links and metadata | `config/public-site.json`, `src/lib/site-path.ts`, `src/lib/site-meta.ts`       |

The evidence provider and links load with the page; the dialog code is imported only when evidence is opened. Story and header links disable speculative route prefetching so the ledger bundle does not compete with the initial page. Inter and Newsreader use Next local-font preloads for their Latin variable fonts.

The filename table is a map, not a replacement for reading the relevant code. [DATA_MODEL.md](DATA_MODEL.md) describes the intake model; the evidence schema and [V03_INTEGRATION_REVIEW.md](V03_INTEGRATION_REVIEW.md) cover the later release.

The opening comparison, outcome cards, field chart, target-year chart and optional collection breakdowns share interpretation state through `src/components/story-comparison-context.tsx`. The opening table, outcome summary and fields also share a timing choice in `src/components/story-controls.tsx`. On time is the default. On time + late adds `timing=realized` to the Story URL. Keep both the four outcome counts and the set of due forecasts unchanged when switching timing. The time view in `src/components/target-year-chart.tsx` regroups the same eligible records via `targetYearResults` in `src/lib/publication.ts`. See [TIME_VIEW.md](TIME_VIEW.md) for the chart choice and why no drift regression or extrapolation is shown.

The optional breakdown follows the year chart and defaults to prediction type. Its counts for every group and reading are computed at build time; full prediction and evidence records are not serialized into the Story. It has one due-outcome table, with future and undated links beneath each group. Counts and ledger links use the same interpretation and eligibility filters; forecast horizon remains available in the research ledger, not the Story breakdown.

## Preserve the research trail

Preserve the original CSV and workbook inputs, every versioned evidence package, and the release snapshots. Never edit them to introduce a new judgment. Generated data under `data/generated/` and public download copies are outputs of the importer, not editing surfaces.

Add citation-only research as a new dated supplement following the existing validated schema. Record sources, locators, what the evidence supports, and check dates. For changed judgments or new predictions, introduce a versioned release, retain prior assessments, update the active-release importer deliberately, and add a dated changelog entry. The [v0.6 evidence package](../kurzweil_verification_v0_6_package/) is the research starting point.

Preserve original IDs in the intake ledger and evidence links. A reconciliation can describe a split, related version, uncertain attribution, or duplicate. Exact dates, known-by dates and estimated eras remain distinct. The snapshot date is a research decision, never the build date.

The 2026-12-12 [attribution supplement](../public/data/attribution-2026-12-12.json) accompanies the canonical data. `src/lib/attribution.ts` validates its entries. A checked excerpt preserves a particular phrase from the cited text and leaves the editorial paraphrase separate. Never infer a quotation from the summary of an interview. `python3 scripts/build-v06.py` reproduces the v0.6 package from v0.5 and the dated K036 editorial inputs. `npm run data:import` refreshes the browsing projections and downloads. Keep the full audit date, targeted IDs and update date in `data/config.json` aligned with the package. Normal builds consume the checked-in package and verify its manifest.

## Interaction contracts

- Story dots, expanded rows, examples and ledger rows open evidence in place. Closing restores the initiating row, scroll and keyboard focus. Back closes; Forward reopens.
- `evidence=<ID>&evidenceReading=<mode>` identifies the open panel. The panel's interpretation is independent of the underlying `reading` filter.
- Public record links and **Copy record link** use `/predictions/?evidence=<id>`. For an original intake record, include `view=intake`. The drawer loads a static JSON summary on demand.
- The **Full record & history** link and standalone curated `/predictions/<id>/` pages are available in local development and preview. The personal-site repository generates redirects for old public URLs. See [STATIC_EXPORT.md](STATIC_EXPORT.md) for the hosting details.
- Field rows group by judgment and sort by target year within each group. Every curated record appears once, with future and undated records outside scored totals.
- `/categories/` remains a compatibility redirect into the Story comparison, retaining interpretation choices and dropping the retired Story cohort setting.
- Native paths must use `sitePath` so the same features work at `/` locally and `/kurzweil-scorecard/` publicly.

## Checks and known limits

`npm run check` validates research integrity, TypeScript and unit tests. After changes to behavior, run `npm run build` and `npm run test:browser`. For hosting changes, build `export:site` and run `test:export`. Screenshots, fixtures and build products stay in ignored `work/` or `out/`.

For the original design rationale see the historical [publication review](PUBLICATION_REVIEW.md). The current findings and rationale are in the [v0.6 change log](CHANGELOG.md#evidence-v06--2027-01-02). The remaining work is research quality and coverage: independently collate original book passages, review ambiguous criteria, and build a bounded source population rather than adding only conspicuous hits or misses. Category samples are small and uneven. Do not turn the domain comparison into a claim about lifetime accuracy.

Useful history: `74f77b5` is the initial Phase 1 site; `6f1108a` is the pre-v0.3 checkpoint; `2ed668e` is the refined Story; `2d83eec` adds the evidence panel. Later work is recorded in [CHANGELOG.md](CHANGELOG.md). Build outputs can be regenerated from source. Publishing is tracked separately in the personal-site repository.
