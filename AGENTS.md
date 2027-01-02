# Kurzweil Scorecard

Work in this saved repository under `~/Repos`. Start with README.md; `docs/MAINTENANCE.md` maps the current architecture and decisions. For packaging, read `docs/STATIC_EXPORT.md`.

- Keep the Story concise and field comparisons prominent. Detailed evidence opens in place. Preserve shareable evidence links, focus restoration, and browser history behavior. Standalone curated record pages are for local development and preview. The hosting repository redirects legacy public record URLs.
- Preserve all original intake files, supplied evidence packages, previous assessments and stable record IDs. Do not edit generated data. Use dated supplements for citation additions and new versioned releases for changed judgments.
- The active release is v0.6. The full audit is dated 2026-10-15. Only K036 was reassessed on 2027-01-02. Build time does not advance either date. Report selected-subset metrics with the actual eligibility denominator, never lifetime accuracy.
- Run `npm run check` for data/code changes. Build before browser tests. Use `npm run export:site` and `npm run test:export` when changing public paths or export behavior.
- Next links handle the configured base path automatically. Use `sitePath` for native anchors, fetches and History API calls.
- `export:site` writes ignored output to `work/public-build/`. GitHub Actions publishes that directory to `/kurzweil-scorecard/` on successful pushes to `main`. Keep generated bundles out of the personal site checkout. See `docs/STATIC_EXPORT.md`.
- Do not commit `work/`, `out/`, `.next/`, dependencies, credentials or local runtime paths. No new dependency or network service is needed for ordinary content/layout changes.
