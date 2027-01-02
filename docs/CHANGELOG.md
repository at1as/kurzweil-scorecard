# Dataset and site history

## Evidence v0.6 — 2027-01-02

**K036 moved from Pending to Partial in all three readings.** The last full audit was **October 15, 2026**. The **January 2, 2027** update covers K036 alone. The other 80 canonical records are unchanged. The [decision log](../kurzweil_verification_v0_6_package/changes.v0.6.csv) compares each verdict with [v0.5](../kurzweil_verification_v0_5_package/).

[Kurzweil’s 2005 dialogue](https://www.writingsbyraykurzweil.com/so-what-is-the-singularity) sets a mid-2020s window in question 7. Question 8 links effective models to understanding the brain’s methods. We retained the editorial endpoint of December 31, 2026 and the existing criteria. Even the Charitable reading requires integrated function across all major regions. The Literal reading also asks how those regions work together in cognition.

- [Lu et al.](https://doi.org/10.1038/s43588-024-00731-3), December 19, 2024, [pp. 892–894, Fig. 2 and Discussion](https://www.oxcns.org/papers/691%20Lu%20et%20al%202024%20Simulation%20and%20assimilation%20of%20the%20digital%20human%20brain.pdf). The researchers fitted 200 million neurons to resting-state fMRI signals. They sampled the larger network of 86 billion neurons and 47.8 trillion synapses using the same structure and fitted parameter distributions. Predicting some variation in one participant’s picture ratings over 30 trials demonstrates limited function. A fit to brain scans gives little independent evidence about the full range of regional functions.
- [Feng et al., CerebroSim](https://arxiv.org/html/2609.27482v1), September 23, 2026 preprint, abstract and §V-B, Fig. 7. The simulation reached 86 billion neurons and 100 trillion synapses. It used imaging to estimate connectivity, simplified spiking neurons and fixed sampled weights without synaptic plasticity. Its comparison of firing patterns covered four voxels in somatosensory cortex.

These functional results justify Partial. Neither study demonstrates the required breadth of integrated function. The active assessment drops the obsolete `REFERENCE_DATE_2025` qualifier. History retains the original values. EXE-019 and EXE-026 reflect the linked outcome and stay outside scoring.

All three readings now share 65 due IDs. Balanced has 18 on time, 11 late, 21 partial and 15 missed, yielding 18/65 (27.7%) on time and 29/65 (44.6%) including late. Capability has 23 due records and adoption has 34. Of 81 records, 14 are upcoming and two undated.

## Evidence v0.5 — 2026-12-12

Outcomes remain fixed at October 15, 2026. The rereading covers the same 81 forecasts and 64 due IDs. See the [decision log](../kurzweil_verification_v0_5_package/changes.v0.5.csv) for the old and new verdicts under all three readings and the evidence limits for individual decisions. The [complete v0.4 release](../kurzweil_verification_v0_4_package/) remains available.

Under Balanced, 18 forecasts came true on time, 11 late, 20 partly and 15 missed. The realized count fell from 33 to 29. Ten Balanced verdicts changed.

- **Partial to On time** — K065 allows screens to be an accepted art medium. K067 describes remote touch emerging. Each threshold has evidence before 2009.
- **On time to Late** — K013 needs actual reading on portable displays. K046 needs a high-resolution display on the small device. The release dates the supporting evidence without assigning an exact first.
- **On time to Partial** — K005 includes internal moving parts. K041 needs more than alerts. K082 concerns typical collaboration across the arts. K083 calls for broad understanding across aging and disease mechanisms.
- **Late to Partial** — K048 needs common use of spoken translation. K064 needs continuity of lifetime records. Available evidence establishes narrower forms of progress.
- K069 moves from Late to Partial in Literal only. The device specifications and use surveys do not establish routine high-resolution handset calls. K034 retains the synopsis price with a separate note on the chapter’s alternative price.

The review also adds survey results on smart home devices and course materials, evidence on distributed research teams and computerized ECGs, and US payment counts for K059. K051 now uses 2017 as the documented date for widespread use in NAND memory. These changes leave the verdicts intact. Two follow-ups remain in the decision log, covering smart clothing (K003) and physical keyboards across devices in use (K006).

The [attribution supplement](../public/data/attribution-2026-12-12.json) contains 81 source entries and 79 short excerpts. K037 and K038 remain secondary reports. All 65 predictions attributed to 1999 have Penguin section locators. The 38 targeting 2009 also link to the author’s reprint. The first Viking printing remains unchecked.

The homepage compares the three readings by capability and adoption, with separate on-time and realized counts. The ledger adds a complete HTML index. The existing public drawer URLs and hosting redirects are unchanged. Drawer citations preserve date precision and reading-specific sources. Versioned downloads and earlier assessments remain available.

## Evidence v0.4 — calibration, deduplication, and correctness review (cutoff 2026-10-15)

Created immutable `kurzweil_verification_v0_4_package/` superseding v0.3 while keeping v0.1, v0.2, and v0.3 untouched and preserving every prior assessment in `revision_history`.

- **Deduplicated three duplicate restatements (84 → 81 canonical):** consolidated `K015` (2010 retinal glasses/contacts) into `K014` (2009), `K025` (2020 `$1,000` brain compute) into `K034` (2019), and `K077` (2019 speech translation) into `K048` (2009). Genuine decade-over-decade progressions (e.g., `K014` → `K030`, `K033` → `K034` → `K035`, `K027` → `K028`) remain separate.
- **Unified `K036` deadline across all three readings:** `"mid-2020s"` now closes December 31, 2026 (`Pending` as of October 15, 2026) in all three readings—matching `K037`/`K043`'s window-endpoint rule (`"early 2030s"` → `2033`) and giving all three tiers an identical **64-record due cohort** (plus 15 pending and 2 undated).
- **Recalibrated the three interpretation tiers and unified labels (`Literal` / `Balanced` / `Charitable` and `On time` / `Late` / `Partial` / `Missed` / `Pending`):**
  - Downgraded overly generous default hits (`K014`, `K067` → `Partial` in Balanced, `Missed` in Literal) and enforced Literal mechanism/scope/adoption thresholds across 31 records (`14 / 64` realized, `21.9%`; `6` on time, `9.4%`).
  - Balanced stands at `33 / 64` realized (`51.6%`; `22` on time, `34.4%`).
  - Tightened Charitable (`45 / 64` realized, `70.3%`; `26` on time, `40.6%`) so it no longer rewrites failed claims into unrelated technologies (`K071`, `K074`, `K004`, `K011`, `K019`, `K029`, `K030`, `K047`, `K058`, `K059`, `K068`, `K075`, `K078`, `K079`, `K084`) or marks 2029 future claims (`K023`, `K045`) On time in 2026.
- **Correctness & SEO fixes:** eliminated the `..` duplicated evidence-note bug and triple-printed provenance notes; fixed `driftYears()` so exact drift (`K033`: `+4y` Literal/Balanced, `+3y` Charitable) is computed in all readings; repaired regional Apple URLs (`N06`, `N71`, `N72`, `O08`) and replaced the `P02` mirror URL with the Internet Archive book record (identified in v0.5 as the 2000 Penguin edition); fixed `"1 predictions"` singular/plural labels; stopped exporting 88 duplicate legacy intake HTML pages (`/predictions/AUD-*`, `DEC-*`, `EXE-*`), keeping legacy leads inspectable in place via the Evidence Drawer (`evidence/*/summary.json`) and downloadable archives.
- **Narrative flow, editorial copy, and performance pass:** synced the headline outcome cards with a live `Literal / Balanced / Charitable` switcher; promoted **Capability vs. Adoption** (`68%` vs. `38%` realized under Balanced) into the main scroll; omitted empty and upcoming-only fields from the primary field chart and added a **What’s still ahead (2026–2045)** chronological milestone strip; removed repetitive audit boilerplate and internal jargon in favor of plain US English with Oxford commas and period-free headings and single-phrase claim titles; decoupled client components from `@/lib/data` and stripped heavy archival fields from the `/predictions/` table payload so the table renders directly in static HTML without a loading flash or multi-megabyte client chunk.
- **Public export hygiene (local notes vs. public bundle):** standalone full-notes pages for current curated IDs remain available in local dev/preview (`npm run dev` / `npm run build` / `npm run preview`), while `npm run export:site` (`PUBLIC_SITE_EXPORT=1`) omits all standalone record pages and scrubs `/predictions/K0xx/` references from exported HTML/JS. Public links and **Copy record link** resolve directly to `/predictions/?evidence=K0xx`, opening the Evidence Drawer in place, and `validateBundle()` actively rejects any leaked `/predictions/K*` page or reference.
- **Navigation, controls, and visual polish:** slimmed the desktop navbar from `91px` to `64px` and capitalized **The Story**; unified the three-tier **Literal / Balanced / Charitable** segmented control across the homepage snapshot, field chart, target-year chart, and `/predictions/` table; widened 1–2 sentence section intro line lengths to avoid stubby wraps while preserving readable long-form line widths in Methodology; added the `BY DEADLINE` eyebrow to *How the target years compare*, tightened Methodology section cadence, merged the stacked `/sources/` notices, moved *Download the data* above the 103-item source links catalog, and fixed download list markers; added Schema.org `WebPage` + `BreadcrumbList` JSON-LD, `<meta name="author">`, subpage social title branding, and `noindex, follow` on the `/categories/` redirect stub.

## 2026-10-20 — Mobile evidence navigation

On screens up to 700px wide, evidence opens in a bottom sheet with the underlying predictions still visible and a persistent “Back to predictions” control. The return control and footer actions have larger touch targets; the interpretation select avoids text-entry zoom on phones. Existing history, scroll/focus restoration and desktop drawer behavior are preserved.

## 2026-10-20 — Analytics and social previews

- Public exports include the existing GA tag on the production host. Enhanced Measurement handles navigation; local previews remain untracked.
- A generated 1200 × 630 social card compares selected fields using the Story's default judgments and fixed review date. Open Graph and X/Twitter metadata point to the versioned image.
- Re-export both apps from their source repositories; the host copy requires no analytics injection.

## 2026-10-20 — Prepare the first personal-site copy

Renamed the collapsed comparison to “Compare by prediction type or decade.” Documented the source-of-truth workflow: commit changes here, build and verify the export, copy only the generated site into a dedicated hosting branch, and record the source revision in its commit message. The rejected colored-bar experiment was fully removed before this checkpoint.

## 2026-10-20 — Simplify optional collection breakdowns

Checkpoint before this change: `f3a4f53`. Moved “More breakdowns” after the target-year chart and made prediction type its default grouping. A single table shows due forecasts and the four outcomes; future and undated counts sit beneath group names. Removed the redundant view modes, empty unreviewed/unknown columns and unresolved forecast-horizon option. Field, target-decade and publication-decade groupings remain available.

The table now follows the same interpretation as the field and year charts. Every count links to that exact population and reading in the ledger. Research records, assessments, eligibility and history are unchanged.

## 2026-10-20 — Simplify Story population controls

Removed “Keep the same 67 predictions” and its explanatory block: it only excluded K036 from the reference and broader readings. The Story field and year charts now always show each reading's eligible forecasts (68 reference/broader, 67 strict at this snapshot). Old Story/category links discard the retired cohort parameter while preserving the interpretation and evidence. Research data, historical assessments and the methodology's fixed-population comparison remain unchanged.

## 2026-10-19 — Public-readiness follow-up

Reviewed the pushed time-chart checkpoint, reachable history, research-document metadata, dependencies and GitHub repository contents. Refreshed `PUBLIC_READINESS.md` to reflect the resolved license, email and repository name. Corrected the README screenshot extension to match its JPEG content. No data, assessments, application behavior or visibility settings changed.

## 2026-10-19 — Outcomes by target year

Private checkpoint before this visualization: `9ca04d6`. Added a Story chart grouping due forecasts by their target year, with count and percentage views. Selecting a year opens its records in place; evidence uses the existing panel. Field and year charts share interpretation and common-cohort settings and the same eligible record population.

The largest reference groups are 2009 (38 records) and 2019 (23). Sample sizes stay visible, and the interface explains that older deadlines have had longer to catch up. No dates, judgments or eligibility flags changed. `TIME_VIEW.md` documents why the available timing evidence does not support an exact-drift regression or extrapolation.

## 2026-10-19 — MIT license and private repository checkpoint

Added the MIT License with Jason Willems as copyright holder, updated package metadata and public documentation, and retained the approved commit email. Updated the local Git remote to the corrected `at1as/kurzweil-scorecard` repository. This checkpoint includes the author CTAs, static-export tooling, public README, screenshot and maintenance documentation. The GitHub repository remains private; the personal-site checkout is unchanged.

## 2026-10-19 — Public repository review

Reviewed reachable Git history, publishable working files, Office-document contents and metadata, and dependency advisories. No credential pattern matches were found; the maintainer's personal commit email is a publication choice. Repository visibility and Git history were not changed. See `PUBLIC_READINESS.md` for scope and findings.

Replaced the internal-facing README with a public introduction, a field-comparison screenshot, setup/check commands, research limits and documentation links. Preserved its detailed data/interface material in `REFERENCE.md`, added contribution guidance, and labeled the original build prompt as historical. Code, research data and assessments are unchanged by this review.

## 2026-10-19 — Author links and public-site export preparation

Evidence-panel checkpoint: `2d83eec`. Added “More from Jason” in the header and a footer author/blog invitation, following the public `what-if-i-joined` site. Prepared a separate static build for `/sites/kurzweil/`, including native asset/download paths, evidence fetches, filter history and production canonical links. The root preview remains available.

Added a validated export, hash manifest, guarded dry-run/copy command, subpath browser checks and an isolated Jekyll compatibility check. Copying requires an explicit `--write`; no changes were made to the Pages checkout and nothing was published. Added maintenance and deployment guides plus repository instructions. Research data, judgments and eligibility are unchanged.

## 2026-10-19 — Evidence without leaving the page

Story squares, expanded prediction rows, judgment examples and ledger records now open an evidence side panel. Closing it restores the same expanded field or filtered table, scroll position and keyboard focus. Browser Back/Forward and direct panel links work; full record URLs and history remain available. The panel carries over the chosen interpretation and separates its controls from the underlying comparison. Static summaries load per record, with recovery for failed loads. All imported data and judgments are unchanged.

## 2026-10-19 — Reading order and explanations

Sorted expanded field predictions by target year within each judgment. Removed periods from section headings, replaced numbered explanation labels with a shaded “Judgments & sources” section, and explained the comparison setting in terms of what happens when it is on or off. The wireless example now distinguishes a correct technology forecast from a less accurate expectation of consumer preference. Assessments and record history are unchanged.

## 2026-10-19 — Copy and comparison polish

Tightened homepage, methodology and research descriptions. Clarified how preference and regulation affect interpretation while retaining adoption requirements. Added percentages beside field counts, corrected accordion chevrons to right/down, inset row totals and removed narrow heading limits. Recorded an evidence side-panel recommendation in `PUBLICATION_REVIEW.md`; navigation is unchanged. Imported evidence, verdicts and history are preserved.

## 2026-10-19 — Homepage consolidation

Checkpoint before refinement: `ac2c4bc`. Expanded the outcome summaries with plain descriptions and examples. Moved all 13 fields, interpretation controls, category definitions and additional breakdowns into the homepage. Field rows expand into linked prediction tables, including future and undated entries outside the score. Prediction squares now have immediate hover/focus previews. The former Categories URL retains its query parameters and leads to the homepage comparison; the separate navigation item is removed. Evidence, eligibility and assessment history are unchanged.

## 2026-10-19 — Publication pass

Rebuilt the homepage around the category findings and concrete judgment examples. Added one-square-per-prediction charts with sample sizes, alternative readings and evidence links. Simplified the default ledger to four columns; all nine research columns remain available. Moved research details into disclosures and shortened methodology. Corrected the default-reading description and the missing Late column in detailed group outcomes. Raw evidence, assessments and scoring are unchanged. See `PUBLICATION_REVIEW.md` for editorial reasoning and remaining publication limits.

## Citation supplement and interface fixes — 2026-10-18

Fixed the missing space below the prediction-ledger notice and inset native dropdown chevrons consistently. Added a versioned citation supplement resolving all 15 previously blank outcome-reference locators, checking one additional Pew section, and adding five primary sources/eight corroborating evidence links. Source-specific findings explain what each citation does and does not support. Source catalogue now contains 103 entries.

Original v0.3 files and every earlier release remain unchanged. The complete imported release object remains available under each record's `release` field. New primary references and check history are appended to the site's evidence projection. Outcome cutoff remains 2026-10-15; citation checks are dated 2026-10-18. Scoring is unchanged.

## Evidence v0.3 — snapshot 2026-10-15

Replaced K001–K050 by stable ID and added K051–K084. Preserved all v0.2 previous assessments exactly, the original 88-row intake, prior reconciliation notes, and downloadable v0.1/v0.2 releases. The pre-integration checkpoint is `6f1108a`.

The active reference cohort has 68 mature forecasts: 25 on-time and 36 fully realized by review. All due outcomes are assessed. Added reference, strict/alternative and broader reading controls, separate deadline/review columns, confidence metadata, conditional legacy/component outcomes, common-cohort comparisons, and timing series with exact/known-by/editorial distinctions. Source catalogue grows to 98 used references. Raw supplied files are unchanged.

K036's alternative deadline makes the native strict cohort 67; mode comparisons use the equal 67-record intersection. K001 now has a correct outcome and bounded early timing. K033 now uses the supplied measured 2013 milestone. These update live judgments while retaining prior decisions in history. See `V03_INTEGRATION_REVIEW.md` for remaining research gaps.

## Evidence v0.2 — snapshot 2026-10-14

Integrated the supplied immutable `2026-10-14-evidence-v0.2` release. No editorial judgments or source dates were changed during integration. All 50 authoritative records and 88 reconciliation decisions are retained. Sources are joined by ID, and original routes stay available without redirects.

The default cohort is the supplied 13 eligible due assessments: 2 correct, 6 partial, 5 wrong/missed. Nine review outcomes remain unknown; full-realization rate is withheld. K033 retains its excluded, interpretation-dependent 3–4-year hardware-proxy assessment. Original v0.1 data and the full v0.2 package remain downloadable.

## Phase 1 / v0.1 — snapshot 2026-10-13

Restore point: Git commit `74f77b5` (`Build initial Kurzweil prediction scorecard`). The site contained 88 unreviewed imported leads, original provenance, and scoring infrastructure. Original downloadable data and configuration are retained in `data/releases/v0.1/`.

## Future corrections

Add a dated release entry and retain previous files. Record affected IDs, the previous and replacement judgments, new evidence, and the reason for correction. Do not rewrite historical source dates or change an immutable release in place. Related deadline versions remain separate records and keep their original routes.
