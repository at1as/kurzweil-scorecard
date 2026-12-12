# The Kurzweil Scorecard

Was Ray Kurzweil wrong? This interactive scorecard compares 81 forecast versions, distinguishes outcomes at the original deadline from what happened later, and shows the evidence behind each judgment.

**Live site:** [jasonwillems.com/sites/kurzweil](https://www.jasonwillems.com/sites/kurzweil/)

The opening comparison shows how often Kurzweil anticipated what technology could do and how widely people would use it. Open a prediction to read its evidence without leaving the chart, or use the ledger to search, filter and export the records.

![The scorecard comparing capabilities and adoption under three readings](docs/images/scorecard-v05.png)

_The page opens on Balanced and On time. Change the reading or timing in any of the three sections to update all three. On time + late also counts forecasts that came true after their deadlines. Copy the page URL to share those settings._

## What this collection measures

This collection covers a selection of Kurzweil’s forecasts. It cannot establish his lifetime accuracy. The judgments are AI-assisted editorial assessments, with alternative interpretations where the wording is ambiguous. The [source supplement](public/data/attribution-2026-12-12.json) includes 79 short excerpts, with the wording checked against the cited texts. The 65 records attributed to 1999 use the Penguin text published in 2000. The first Viking printing remains unchecked. K037 and K038 rely on reported remarks.

In **v0.5**, the default Balanced reading scores 64 forecasts whose deadlines had passed by **October 15, 2026**. Of those, **18 were on time, 11 were late, 20 were partial, and 15 were missed**. Fifteen upcoming forecasts and two undated records stay outside that denominator. Partial outcomes receive no fractional credit. All 88 original research leads and earlier assessments remain available as history.

### How much depends on the reading?

The capability, adoption and All due columns below use On time + late. The other eight due forecasts concern different kinds of claims and count toward the overall score.

| Reading | Technical capability | Adoption | All due | On time across all due |
| --- | ---: | ---: | ---: | ---: |
| Literal | 7/22 (32%) | 3/34 (9%) | 13/64 | 7/64 |
| Balanced | 16/22 (73%) | 9/34 (26%) | 29/64 | 18/64 |
| Charitable | 19/22 (86%) | 21/34 (62%) | 45/64 | 27/64 |

[Review the changes from v0.4](kurzweil_verification_v0_5_package/changes.v0.5.csv) or [inspect the scores and contributing IDs](public/data/metrics.json). The outcome cutoff and the date we checked the source wording are tracked separately.

### Explore the collection

- Expandable comparisons across 11 fields with due forecasts, definitions of all 13 fields and a target-year chart.
- Evidence panels with criteria, source links, timing and alternative readings.
- A searchable ledger with shareable filters, CSV export and a complete HTML text index. A [public evidence link](https://www.jasonwillems.com/sites/kurzweil/predictions/?evidence=K001) opens the selected record in the drawer.
- The original intake, versioned research packages and assessment history.

## Run locally

Requires **Node.js 22+** and **Python 3**. No API keys, database or backend account are needed. Fonts are bundled locally.

```sh
make
```

Open [the development site](http://127.0.0.1:3000/) or the port printed by Next.js. `make`, `make dev` and `make run` install missing dependencies on first use, import the data and start the development server. If your shell uses an older Node, Make tries the installed nvm version specified by `.nvmrc`.

Use `make preview` to build and serve the [public-path preview](http://127.0.0.1:3100/sites/kurzweil/). `make check` runs the data, type and unit checks. To run without Make, use `npm ci`, `npm run data:import` and `npm run dev`.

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

Serve `out/` on a static host with directory-index support. No application server or SPA catch-all rewrite is required.

For hosting beneath a path such as `/sites/kurzweil/`, configure `config/public-site.json`, then run `npm run export:site`. That creates a separate validated bundle under `work/public-build/`. See the [export guide](docs/STATIC_EXPORT.md) for previews, Jekyll compatibility, and the optional copy command. Building does not publish anything.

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
