# Data and interface reference

This is the detailed reference for the active v0.6 release. For a project introduction and local setup, see the [README](../README.md). For architecture and release changes, see the [maintenance guide](MAINTENANCE.md).

## Evidence and history

Start with the [v0.6 evidence package](../kurzweil_verification_v0_6_package/) and the [v0.6 changelog](CHANGELOG.md#evidence-v06--2027-01-02). The dated citation supplement in `data/research/citation-supplement-2026-10-18.json` resolves 15 blank locators and adds five corroborating primary sources without changing the imported judgments. The evidence packages are immutable. The importer checks every manifest hash.

- `data/generated/predictions.json`: original 88-row intake with every raw field and source checksum preserved.
- `data/generated/reviewed.json`: 81 records adapted from the authoritative v0.6 package. The complete original object is retained under `release` in each record.
- `src/lib/evidence-model.ts`: package schemas; `src/lib/evidence.ts`: adapter and semantic validation.
- `src/lib/data.ts`: separate curated and original populations, source catalogue, coverage, and reconciliation joins.
- `data/releases/v0.1/`: pre-integration site data and configuration, preserved from commit `74f77b5`.
- `data/releases/v0.2/`: frozen pre-v0.3 site data, metrics, and configuration.
- `data/research/`: validated, dated supplements applied to the browsing/evidence projection; raw release payloads remain unchanged.
- `docs/CHANGELOG.md`: dated release and integration history.
- `public/data/releases/`: immutable downloadable snapshots; `public/data/predictions.json` is the current joined dataset.

The original intake ledger and evidence drawer retain all 88 leads under their original IDs. A reconciliation can describe a split, an unresolved attribution, a distinct forecast version, or a duplicate. A later 2029 forecast cannot silently replace an unlocated 2019 forecast.

### Rebuild and future corrections

```sh
npm run data:import
npm run check
npm run build
```

Never edit generated JSON, original intake, or any released evidence package to record new research. Add a new versioned evidence release and a dated change-log entry describing the affected IDs, prior assessment, new assessment, evidence, and rationale. Update the importer’s active-release configuration deliberately and retain previous release files and stable record IDs. Existing v0.1 curation files are retained for historical compatibility; they do not override versioned evidence assessments.

The importer validates package integrity, source references, all original mappings, categories, review states, and eligibility before producing release data. Site statistics are recomputed from records, not read from the package’s frozen metrics snapshot. Baseline tests compare recomputed results with the supplied snapshot to detect integration errors.

## Statistical contract

Balanced is the default reading (`reference` in the data). Of the 65 due records, 18 were on time (27.7%), 11 were late, 21 were partial, and 15 were missed. Including late outcomes, 29 were fully realized (44.6%). The 81-record distribution has 19 On time, 11 Late, 22 Partial, 15 Missed, and 14 Pending verdicts. One On time and one Partial record are undated and stay outside the deadline-based rates.

Each record contains Literal (`strict`), Balanced (`reference`), and Charitable (`broader`) readings with separate criteria, deadline and review outcomes, explanations, and eligibility. The comparison uses the intersection of eligible records across all three readings. In v0.6 all three score the same 65 due records. K036 has a December 31, 2026 deadline in every reading and counts as Partial in all three.

Partials earn no half-points. Conditional intake assessments and stronger-than-source comparators stay outside the scored collection. All 88 original dispositions remain available, including component outcomes for multi-target imports. The interface maps the supplied `WRONG` verdict to `MISSED`. All 81 canonical records have completed editorial assessments with separate confidence ratings for attribution, outcome, and timing.

Timing has exact-event, documented-by, editorial-era-bound, and unestablished types. Chess retains its −3 to −1 year drift range. K033 uses the supplied 2013 performance milestone, four years late under the Balanced criterion. Known-by and approximate dates are never converted into invented first-achievement dates. Unfulfilled due records show overdue status at the release cutoff. Prior judgments remain in record history and versioned downloads.

The last full audit was **October 15, 2026**. The **January 2, 2027** update covers K036 alone. Build time never changes those dates. All 13 original categories remain. The [v0.3 integration review](V03_INTEGRATION_REVIEW.md) documents the earlier package checks and research gaps.

## Pages and interactions

- `/`: a comparison of capability and adoption under all three readings, outcome summaries and 11 expandable fields with due forecasts. All 13 definitions remain available. Squares preview the claim on hover/focus and open evidence in a side panel. Field rows open into prediction tables; future and undated records stay outside the score. Reading and timing choices survive reloads. The opening table, outcome summary and field chart use the same controls. All four outcome cards and field markers remain visible. Timing changes which rate is emphasized. All three readings cover the same due forecasts in v0.6. The old Story `cohort` setting is discarded. Category definitions are collapsed beneath the field chart. The target-year chart follows, then a collapsed “More breakdowns” table defaults to prediction type. Its due-outcome counts and ledger links share the chart interpretation; future and undated records appear separately beneath group names. Field, target-decade and publication-decade groupings are also available.
- `/predictions/`: curated records by default; Original intake view preserves the original research inventory. The default table shows four columns; “Show research columns” restores all nine. Prediction links open the same evidence panel while filters, sorting and pagination stay in place. The static text index includes every curated forecast with the three verdicts, Balanced reasoning and citations. Share a text entry using an anchor such as `/predictions/#forecast-K065`. Filters, CSV export and drawer links work in the browser.
- Public `/predictions/?evidence=K001` opens the reviewed record's drawer. For an original intake record, use `/predictions/?view=intake&evidence=AUD-001`.
- Local development and preview include standalone `/predictions/<id>/` pages for current curated IDs. The public export omits standalone record pages. The hosting repository redirects old public record paths to the corresponding drawers.
- `/categories/`: compatibility route to `/#by-field`, retaining query parameters except the retired Story `cohort` setting. The comparison is now part of the homepage.
- `/sources/`: 134 source references (129 imported plus five supplemental), eight source-coverage entries, 79 short excerpts, provenance limits, original reports, and versioned downloads.
- `/methodology/`: eligibility, uncertainty, editorial review states, date rules, and population limits.

Evidence panels show the selected judgment, criterion, deadline/review outcomes and named source links. Source notes and the original attribution expand in place. Close, Escape, backdrop click or Back return to the originating row; Forward reopens the panel. On narrow screens evidence opens in a bottom sheet. The public **Copy record link** action shares a drawer URL. Local curated drawers also have a **Full record & history** link. `evidence=K002&evidenceReading=strict` opens a panel on the current page without changing its `reading` filter. The drawer loads `/evidence/<id>/summary.json` on demand.

The Story defaults to Balanced and On time. Use `timing=realized` to include late successes. For example, `/?reading=strict&timing=realized#by-field` opens the Literal field comparison with On time + late selected. Default choices are omitted from links.

The ledger accepts `q`, `category`, `tag`, `source`, `publication`, `target`, `verification`, `verdict`, `type`, `horizon`, `cohort`, `reading`, `view`, `sort`, `order`, `page`, `size`. `reading=reference|strict|broader` selects Balanced, Literal, or Charitable. On the ledger, `cohort=common` selects the 65 records eligible in all three readings, and `on-time`, `realized`, `new`, and `undated` select other record sets. `view=intake` shows original leads. Its Outcome column sorts and filters by the conditional judgment of the imported wording. `verdict=LINKED` selects leads without a single conditional judgment. `verdict=UNREVIEWED` continues to return the full intake. Conditional citations stay separate from scored evidence, and the CSV Verdict column preserves the original unreviewed status. The legacy `view=verified` filter shows supplied editorial assessments. Filters combine with AND. CSV exports include every filtered row and escape formula prefixes.
