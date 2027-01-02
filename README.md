# The Kurzweil Scorecard

Was Ray Kurzweil wrong? This interactive scorecard compares 81 forecast versions, distinguishes outcomes at the original deadline from what happened later, and shows the evidence behind each judgment.

**Live site:** [jasonwillems.com/kurzweil-scorecard](https://www.jasonwillems.com/kurzweil-scorecard/)

The opening comparison shows how often Kurzweil anticipated what technology could do and how widely people would use it. Open a prediction to read its evidence without leaving the chart, or use the ledger to search, filter and export the records.

![The scorecard comparing capabilities and adoption under three readings](docs/images/scorecard-v06.png)

_The page opens on Balanced and On time. Change the reading or timing in any of the three sections to update all three. On time + late also counts forecasts that came true after their deadlines. Copy the page URL to share those settings._

## What this collection measures

This collection covers a selection of Kurzweil’s forecasts. It cannot establish his lifetime accuracy. The judgments are AI-assisted editorial assessments, with alternative interpretations where the wording is ambiguous. The [source supplement](public/data/attribution-2026-12-12.json) includes 79 short excerpts, with the wording checked against the cited texts. The 65 records attributed to 1999 use the Penguin text published in 2000. The first Viking printing remains unchecked. K037 and K038 rely on reported remarks.

**v0.6** scores 65 due forecasts under all three readings. Balanced records **18 on time, 11 late, 21 partial and 15 missed**. The rates are 18/65 (27.7%) on time and 29/65 (44.6%) including late. The 14 upcoming forecasts and two undated records stay outside that denominator. Partial outcomes receive no fractional credit. All 88 original research leads and earlier assessments remain available as history.

The last full audit was **October 15, 2026**. The **January 2, 2027** update covers K036 alone. Its mid-2020s window closed on December 31, 2026. The [evidence review](docs/CHANGELOG.md#evidence-v06--2027-01-02) explains why all three readings changed from Pending to Partial.

### How much depends on the reading?

The capability, adoption and All due columns below use On time + late. The other eight due forecasts concern different kinds of claims and count toward the overall score.

| Reading | Technical capability | Adoption | All due | On time across all due |
| --- | ---: | ---: | ---: | ---: |
| Literal | 7/23 (30%) | 3/34 (9%) | 13/65 | 7/65 |
| Balanced | 16/23 (70%) | 9/34 (26%) | 29/65 | 18/65 |
| Charitable | 19/23 (83%) | 21/34 (62%) | 45/65 | 27/65 |

[Review the changes from v0.5](kurzweil_verification_v0_6_package/changes.v0.6.csv) or [inspect the scores and contributing IDs](public/data/metrics.json). Each assessment keeps its own review date. Source checks are dated separately.

### Explore the collection

- Expandable comparisons across 11 fields with due forecasts, definitions of all 13 fields and a target-year chart.
- Evidence panels with criteria, source links, timing and alternative readings.
- A searchable ledger with shareable filters, CSV export and a complete HTML text index. A [public evidence link](https://www.jasonwillems.com/kurzweil-scorecard/predictions/?evidence=K001) opens the selected record in the drawer.
- The original intake, versioned research packages and assessment history.

## Run locally

Requires **Node.js 22+** and **Python 3**. No API keys, database or backend account are needed. Fonts are bundled locally.

```sh
make
```

Open [the development site](http://127.0.0.1:3000/) or the port printed by Next.js. `make`, `make dev` and `make run` install missing dependencies on first use, import the data and start the development server. If your shell uses an older Node, Make tries the installed nvm version specified by `.nvmrc`.

Use `make preview` to build and serve the [public-path preview](http://127.0.0.1:3100/kurzweil-scorecard/). `make check` runs the data, type and unit checks. To run without Make, use `npm ci`, `npm run data:import` and `npm run dev`.

For a production build and local preview:

```sh
npm run build
npm run preview
```

This generates and serves `out/`. The application is fully static; search, filters and evidence panels run in the browser. Data changes require a rebuild.

## Check changes

```sh
npm run check                   # data integrity, TypeScript and unit tests
npm run build
npx playwright install chromium # first use
npm run test:browser
```

Browser tests cover navigation, filtering, record history, evidence panels, keyboard behavior, accessibility and mobile layout. Reports stay in ignored `work/`. An existing Chromium can be selected with `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`.

## Deploy

Merging into `main` publishes the Scorecard directly to GitHub Pages after validation and browser tests pass. Pull requests run the same checks without deploying. See the [publishing guide](docs/STATIC_EXPORT.md) for local previews and recovery.

## Research and contributions

Corrections are welcome. Identify the prediction ID, interpretation, source passage and outcome evidence so a judgment can be checked. See [CONTRIBUTING.md](CONTRIBUTING.md) for the workflow. Preserve original inputs and earlier assessments; research updates belong in dated supplements or new releases.

- [Data and interface reference](docs/REFERENCE.md): populations, interpretations, timing rules, routes and URL filters.
- [Data model](docs/DATA_MODEL.md): schemas and provenance.
- [Research gaps](docs/V03_INTEGRATION_REVIEW.md): unresolved attribution and coverage questions.
- [Maintenance guide](docs/MAINTENANCE.md): architecture, commands and historical decisions.
- [Changelog](docs/CHANGELOG.md): research and interface changes.

Built with Next.js, React, TypeScript, TanStack Table and Zod. Charts use HTML/CSS; the evidence panel uses a native modal dialog.

## License and attribution

Licensed under the [MIT License](LICENSE). Third-party quotations and source materials retain their own rights; the project license does not relicense those works.

An independent project by [Jason Willems](https://www.jasonwillems.com/), not affiliated with Ray Kurzweil.
