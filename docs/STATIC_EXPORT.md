# Static export for jasonwillems.com

The deployment target is `https://www.jasonwillems.com/sites/kurzweil/`. Export preparation happens entirely in this repository. Copying into the personal-site repository is a separate command; publishing remains that repository's deployment step.

## Build and inspect

From this repository, with Node 22+ and Python 3 installed:

```sh
npm ci
npm run check
npm run export:site
npm run export:preview
```

Open **http://127.0.0.1:3100/sites/kurzweil/**. Use `PORT=3101 npm run export:preview` if needed. The prefix matters: a root-only preview can hide broken asset paths.

`export:site` imports and validates the preserved research packages, builds the public static routes, checks the output, and writes `work/public-build/export-manifest.json`. It does not copy files to another repository, run Git, or deploy. The output and intermediate files are ignored by Git. The ordinary `out/` root preview stays intact.

The manifest records the base path, research snapshot, and SHA-256 of each exported file. The validator checks the page and asset inventory, requires a static evidence summary for every curated and original intake record, and rejects standalone record pages. It also checks native URL prefixes, public-download hashes, and common credential and local-path patterns. It does not fetch citations or conduct new research. Build time never changes the research cutoff.

Test the actual subpath bundle:

```sh
npx playwright install chromium    # once, unless using an installed browser
npm run test:export
```

The suite starts a server on port 4101 and checks every manifest file by hash, header/footer links, navigation, evidence, filters, downloads, category redirects, canonical URLs, accessibility, and responsive layout. Set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` to use an existing Chromium executable. Reports and screenshots are under `work/`.

## Configuration and paths

`config/public-site.json` is the deployment configuration:

```json
{
  "basePath": "/sites/kurzweil",
  "origin": "https://www.jasonwillems.com",
  "destination": "../at1as.github.io/sites/kurzweil"
}
```

`destination` is resolved relative to this repository, not the shell's working directory. The copy tool requires it to end with the configured `/sites/<slug>` and requires its parent `sites` directory to exist. Changing the slug or origin requires a new export. Changing the destination alone changes where a reviewed bundle is copied.

Next.js `basePath` is baked into the build. `next/link` and Next router navigation add it automatically. Native anchors, `fetch`, redirects and History API URLs use `src/lib/site-path.ts`. Do not prefix Next links a second time. Author links are defined in that helper too. Canonical and social URLs use `src/lib/site-meta.ts` and always point to the configured public location, including in local previews.

## Copy into the hosting checkout

This repository is the source of truth. The personal-site repository receives a generated copy under `sites/kurzweil/`; it is not currently a submodule. Make application and research changes here, commit them, then rebuild and copy the export. Do not edit the generated copy in the hosting repository.

Create or switch to a dedicated branch in the hosting checkout before copying:

```sh
npm run export:copy               # inspect destination; write nothing
npm run export:copy -- --write    # explicitly copy the reviewed bundle
```

After copying, review and commit only `sites/kurzweil/` and any intentional Sites-directory entry changes. Record the source commit SHA in the hosting commit message, then push that hosting branch for review. Merging into `master` is the separate publication step. Do not include unrelated untracked files or local work.

The second command writes only the configured `sites/kurzweil` directory. It does not edit the parent site's configuration, index, posts, navigation, or other projects. It performs no Git operations.

An empty or absent destination is accepted. For later exports, the destination must have this exporter's manifest, with every file still matching it. Added, removed or edited files stop the copy. Symlinks and overlapping source/destination paths are rejected. The new bundle is staged beside the destination, validated, and installed by rename; the previous directory is restored if installation fails. There is no force-overwrite flag. Preserve destination edits and reconcile them in the source before replacing an export.

Review the resulting diff in the personal-site repository before committing or publishing. That repository can contain unrelated work; do not include it in a site-only commit by accident. Its deployment workflow, inspected on 2026-10-19, builds Jekyll and deploys on pushes to `master`. Recheck the workflow at publication time.

## Jekyll compatibility

The parent site uses Jekyll. Do **not** add `.nojekyll` to it. Exported HTML has no YAML front matter and should be copied unchanged. Keep the full bundle, including Next's route payloads, evidence JSON, fonts and research downloads. No server, API keys, database, or SPA catch-all rewrite is required.

The following include rules were already present in the parent `_config.yml` when inspected:

```yaml
include:
  - _next
  - _not-found
  - "__next*.txt"
  - _buildManifest.js
  - _clientMiddlewareManifest.js
  - _ssgManifest.js
```

An optional check builds an isolated Jekyll fixture with those rules, then verifies that every exported file survives byte for byte:

```sh
npm run test:jekyll
```

It needs an installed `jekyll` command; `JEKYLL_BIN=/absolute/path/to/executable npm run test:jekyll` selects another executable or wrapper. Its source and output stay under `work/jekyll-check-*`. The check neither reads nor writes the parent checkout. It checks static-file preservation; it does not replace a full build of the parent site when actually integrating there.

Jekyll 4.2.2 was used for the initial compatibility check. Keep directory-index/trailing-slash support and correct JavaScript, CSS, JSON, and font MIME types on any replacement host. A nested `404.html` is included; the parent host determines which 404 page is served for unknown URLs.

## Recovery and repeatability

- Only a successful export creates a new reviewed manifest. After any failure, fix it and rerun `export:site` before copying.
- A stale or edited bundle fails manifest verification. Rebuild instead of editing generated files.
- If the raw public downloads change after export, the copy check asks for a new build. Source edits also require rebuilding; the copy command does not compile them.
- For a rollback, check out the desired source revision, regenerate its export, review it, then copy through the same guarded path. Git history in the hosting repository offers a second rollback point after publication.
- Root development remains `npm run dev`; a production root preview is `npm run build` then `npm run preview`. Never use `next start` with this export configuration.

## Google Analytics

The public layout includes `src/components/page-views.tsx`, using the existing
`G-Q5N6H3PVG2` tag. It is part of each build; the hosting repository does not inject
or rewrite analytics. Re-export normally to retain it. Only a subpath export opened
on `https://www.jasonwillems.com/sites/kurzweil/` initializes the tag. Local previews,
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
the live property. Live GA reports can only be confirmed after the hosting branch deploys.

## Social share card

`src/app/share-card.png/route.tsx` renders a 1200 × 630 PNG at build time using Next's
ImageResponse. It uses the same field summaries, default interpretation and fixed
research cutoff as the Story. No external image/font service is needed. Edit copy and
artwork here, then export again; never patch the generated image in the host checkout.
`src/lib/site-meta.ts` supplies absolute Open Graph and X/Twitter image URLs on all
public pages. The public build ID versions the image URL for crawler caches.

### October 20, 2026 verification

TypeScript, 78 unit tests and all six export browser tests passed. The finished
copies were also verified through the real hosting repo's Jekyll build, matching every
manifest hash. A separate check loaded the current Google tag with production-origin
requests mapped to local export files and all collection intercepted. Both apps emitted
homepage and Methodology page views with the correct URLs/referrers. Calculator test
amounts and their SHA-256 hashes were absent from all intercepted requests. No test
hits were sent to the property. This validates emitted requests, not the GA reporting
backend or a live deployment.

## Search metadata and the parent sitemap

`src/lib/site-meta.ts` supplies canonical URLs, descriptions, and social metadata in the initial static HTML. Ledger search, filter, and evidence queries share the `/predictions/` canonical URL. The sitemap lists the Story, ledger, Methodology, and Sources. The host's `_data/static_sitemaps.json` excludes the `/categories/` compatibility redirect and error pages. The host runs `make check-seo` during deployment.

## Legacy prediction links

The public ledger includes an HTML index of every curated forecast, its three judgments, the Balanced rationale and citations. Text links such as `/predictions/#forecast-K065` work without JavaScript. Interactive browsing uses the drawer. A curated link such as `/predictions/?evidence=K001` or an intake link such as `/predictions/?view=intake&evidence=AUD-001` loads the corresponding static summary. Local development and preview retain standalone pages for current curated IDs.

Jekyll in [the hosting repository](https://github.com/at1as/at1as.github.io) generates compatibility redirects for old `/sites/kurzweil/predictions/<id>/` URLs. Their targets use the relevant drawer link, including the surviving ID for each consolidated prediction. The redirects carry `noindex` and are excluded from the sitemap.
