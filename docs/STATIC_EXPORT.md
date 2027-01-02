# Publishing the Scorecard

The [live Scorecard](https://www.jasonwillems.com/kurzweil-scorecard/) runs on this repository’s GitHub Pages project site. The site inherits the account’s custom domain. Keep the Pages source set to **GitHub Actions**.

## Releases

[The Pages workflow](../.github/workflows/pages.yml) checks pull requests to `main` and pushes to `main`. It installs dependencies from the lockfile, validates research and types, runs unit tests and checks both the root preview and production bundle in Chrome. Pull requests have read-only permissions.

Every successful push to `main` deploys only `work/public-build/`. A failed check leaves the previous publication in place. To retry a transient failure, rerun the workflow on `main`. To roll back a change, merge a revert into `main`. Check [Actions](https://github.com/at1as/kurzweil-scorecard/actions/workflows/pages.yml) for the deployment result.

The personal site links here and forwards old Scorecard bookmarks. A Scorecard release requires no changes to the personal site.

## Local checks

Use Node 22+ and Python 3. Set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` to an existing browser or install Chromium with `npx playwright install chromium` after `npm ci`.

```sh
npm ci
npm run check
npm run export:site
npm run test:export
npm run export:preview
```

Open [the local public-path preview](http://127.0.0.1:3100/kurzweil-scorecard/). The export browser suite runs on port 4101. For the local root preview and standalone record pages, use `npm run build` and `npm run test:browser`.

## Paths and artifacts

`config/public-site.json` defines the origin and repository path. Next links use the build-time base path. Use `sitePath` for native links, fetches and History API calls. The sitemap, canonical URLs, social images and analytics use the same configuration. If the repository is renamed, update this configuration and the links and redirects in the personal site.

The export imports the preserved packages, validates checksums and the static inventory, and writes a SHA-256 manifest. Browser checks verify every listed file, evidence links, public downloads, sitemap and analytics. The artifact excludes the repository, dependency tree and private preview pages. The manifest separates the latest research snapshot from the full audit date and lists the updated IDs. Build time never changes these dates.

## Evidence and old links

Share `/kurzweil-scorecard/predictions/?evidence=K001` for a curated prediction or `/kurzweil-scorecard/predictions/?view=intake&evidence=AUD-001` for an intake record. The ledger also includes a text index at anchors such as `#forecast-K065`. Old links under `/sites/kurzweil/` are handled by the personal site.

## Google Analytics

The public layout includes `src/components/page-views.tsx`, using the existing
`G-Q5N6H3PVG2` tag. It is part of each build; GitHub Pages serves the built files unchanged. Only a subpath export opened
on `https://www.jasonwillems.com/kurzweil-scorecard/` initializes the tag. Local previews,
private routes and alternate hosts do not load Google scripts or send analytics.

The config sends the initial page view. The shared stream's Enhanced Measurement
remains enabled by Jason's choice (October 20, 2026), and handles history navigation;
we send no additional manual page-view or calculator events. Enhanced Measurement can
also record clicks, searches, forms and scrolls according to the stream settings.
Query-only history changes can therefore count as views; this is not a path-only counter.
Do not add a second SPA page-view effect without revisiting those settings.

The custom event `kurzweil_blog_click` records activations of the two blog links.
The header sends `link_placement=header` and `link_text=More from Jason`.
The footer sends `link_placement=footer` and `link_text=Read my blog`.
Both send `link_url=https://www.jasonwillems.com/blog/`. The author credit
links to the homepage and is excluded. A click measures intent. The blog’s
page view measures arrival.

For a placement breakdown in GA4, register `link_placement` as an
[event-scoped custom dimension](https://support.google.com/analytics/answer/14239696)
under Admin → Data display → Custom definitions. Filter by the event name
`kurzweil_blog_click` and compare event counts by that dimension.

The tag uses Google’s native page URL and referrer handling so navigation is attributed
to the correct page. Enhanced Measurement may include URL query parameters and search
terms. Our component never reads calculator values, input fields or application state. Advertising
consent is denied and Google signals, ad personalization and enhanced conversions are
disabled for these apps. Calculator values must stay in tab memory, outside URLs,
browser storage, dataLayer, event parameters, page titles and custom dimensions.

Export browser tests serve the real build under the production origin using intercepted
requests, check initialization/navigation, and block collection so tests do not pollute
the live property. Live GA reports can only be confirmed after deployment.

## Social share card

`src/app/share-card.png/route.tsx` renders a 1200 × 630 PNG at build time using Next's
ImageResponse. It uses the same field summaries, default interpretation and review
dates as the Story. No external image/font service is needed. Edit copy and
artwork here, then export again; the workflow generates the image during the build.
`src/lib/site-meta.ts` supplies absolute Open Graph and X/Twitter image URLs on all
public pages. The public build ID versions the image URL for crawler caches.
