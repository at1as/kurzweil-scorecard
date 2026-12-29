import deployment from "../../../config/public-site.json";
import { attributionInfo, attributionStats } from "@/lib/attribution";
import { pageMetadata } from "@/lib/site-meta";
import { sitePath } from "@/lib/site-path";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDownToLine, BookOpen } from "lucide-react";
import {
  coverage,
  evidenceCoverage,
  remainingResearch,
  evidenceSources,
  AS_OF,
  AS_OF_LABEL,
  predictions,
  originalIntake,
  release,
  researchSupplement,
} from "@/lib/data";
import { JsonLd } from "@/components/json-ld";
import { Eyebrow, External, Notice, SectionHeading } from "@/components/ui";

export const metadata: Metadata = pageMetadata(
  "/sources/",
  "Sources",
  "Sources, versioned data releases, coverage notes, and downloadable files behind the Kurzweil Scorecard.",
);

const current = `v${release.id}`;
const canonical = `/data/releases/${current}/predictions.canonical.${current}.json`;
const editions = "/data/attribution-2026-12-12.json";
const site = `${deployment.origin}${deployment.basePath}`;
const dataset = {
  "@context": "https://schema.org",
  "@type": "Dataset",
  "@id": `${site}${canonical}`,
  name: "The Kurzweil Scorecard",
  version: release.id,
  url: `${site}/sources/#download-the-data`,
  mainEntityOfPage: { "@id": `${site}/sources/#webpage` },
  description: `A selected collection of ${predictions.length} forecasts by Ray Kurzweil. Three editorial readings distinguish on-time, late, partial and missed outcomes through ${AS_OF_LABEL}.`,
  creator: {
    "@type": "Person",
    name: "Jason Willems",
    url: `${deployment.origin}/`,
  },
  dateModified: attributionInfo.checkedAt,
  isAccessibleForFree: true,
  distribution: {
    "@type": "DataDownload",
    encodingFormat: "application/json",
    contentUrl: `${site}${canonical}`,
  },
};

function ReleaseFiles({
  version,
  previous,
}: {
  version: string;
  previous: string;
}) {
  return (
    <ul className="download-list">
      {[
        [`predictions.canonical.${version}.json`, `Assessments · ${version}`],
        [`changes.${version}.csv`, `Changes from ${previous} · CSV`],
        [
          `metrics.${version}.json`,
          `Results by reading and field · ${version}`,
        ],
        [`sources.${version}.json`, `Source catalog · ${version}`],
        [
          `source-coverage.${version}.json`,
          `Coverage and remaining work · ${version}`,
        ],
        [
          `legacy-reconciliation.${version}.json`,
          `Intake decisions · ${version}`,
        ],
        ["MANIFEST.json", `File checksums · ${version}`],
      ].map(([file, label]) => (
        <li key={file}>
          <a href={sitePath(`/data/releases/${version}/${file}`)} download>
            {label}
          </a>
        </li>
      ))}
    </ul>
  );
}

export default function Sources() {
  const legacy = coverage.filter((s) => s.id.startsWith("LEGACY"));
  return (
    <div className="container page-container">
      <JsonLd
        path="/sources/"
        name="Sources"
        description="Sources, versioned data releases, coverage notes, and downloadable files behind the Kurzweil Scorecard."
        dateModified={attributionInfo.checkedAt}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(dataset).replace(/</g, "\\u003c"),
        }}
      />
      <div className="page-intro">
        <Eyebrow>THE RESEARCH</Eyebrow>
        <h1>Sources & record history</h1>
        <p>
          Trace a forecast to its source, check the outcome evidence or compare
          the results across releases.
        </p>
      </div>
      <Notice>
        <strong>Dataset {current}.</strong> Outcomes are assessed through{" "}
        <time dateTime={AS_OF}>{AS_OF_LABEL}</time>. The{" "}
        <a href={sitePath(editions)} download>
          forecast excerpts and locators
        </a>{" "}
        were checked on{" "}
        <time dateTime={attributionInfo.checkedAt}>
          {attributionInfo.checkedAt}
        </time>
        .{" "}
        <strong>Citation supplement · {researchSupplement.checked_at}.</strong>{" "}
        The earlier{" "}
        <a
          href={sitePath("/data/research/citation-supplement-2026-10-18.json")}
          download
        >
          evidence supplement
        </a>{" "}
        adds {researchSupplement.sources.length} corroborating sources.
      </Notice>
      <div className="coverage-metrics">
        <div>
          <strong>{originalIntake.length}</strong>
          <span>original leads reconciled</span>
        </div>
        <div>
          <strong>{predictions.length}</strong>
          <span>reviewed predictions</span>
        </div>
        <div>
          <strong>{evidenceSources.length}</strong>
          <span>linked sources</span>
        </div>
        <div>
          <strong>{attributionStats.excerpts}</strong>
          <span>forecasts with excerpts</span>
        </div>
      </div>
      <section id="download-the-data" className="section dataset-section">
        <div>
          <Eyebrow>DATA & HISTORY</Eyebrow>
          <h2>Download the data</h2>
          <p>
            The current JSON includes assessments, outcome evidence and source
            notes. The intake CSV preserves all {originalIntake.length} original
            leads, including duplicates and claims excluded from scoring.
          </p>
          <div className="hero-actions">
            <a
              className="button button-primary"
              href={sitePath("/data/predictions.json")}
              download
            >
              Current predictions JSON <ArrowDownToLine size={16} />
            </a>
            <a className="button" href={sitePath("/data/intake.csv")} download>
              Original intake CSV <ArrowDownToLine size={16} />
            </a>
          </div>
          <ul className="download-list">
            <li>
              <a href={sitePath(editions)} download>
                Forecast excerpts and source locators · JSON
              </a>
            </li>
            <li>
              <a href={sitePath("/data/metrics.json")} download>
                Metrics and record IDs by reading and claim type · JSON
              </a>
            </li>
          </ul>
          <p>
            <strong>Suggested citation.</strong> Jason Willems,{" "}
            <cite>
              <a href={sitePath(canonical)}>
                The Kurzweil Scorecard, dataset {current}
              </a>
            </cite>
            . Outcomes reviewed through{" "}
            <time dateTime={AS_OF}>{AS_OF_LABEL}</time>.
          </p>
        </div>
        <div className="reference-note">
          <span className="micro-label">VERSIONED RESEARCH DOWNLOADS</span>
          <ReleaseFiles version={current} previous="v0.4" />
          <details className="editorial-disclosure">
            <summary>Earlier releases · v0.1–v0.4</summary>
            <ReleaseFiles version="v0.4" previous="v0.3" />
            <ul className="download-list">
              {[
                [
                  "predictions.canonical.v0.3.json",
                  "v0.3 previous assessments",
                ],
                ["verification-dossiers.v0.3.md", "v0.3 evidence dossiers"],
                [
                  "legacy-conditional-outcomes.v0.3.csv",
                  "Conditional legacy outcomes",
                ],
              ].map(([file, label]) => (
                <li key={`v03-${file}`}>
                  <a href={sitePath(`/data/releases/v0.3/${file}`)} download>
                    {label}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href={sitePath(
                    "/data/releases/v0.2/predictions.canonical.v0.2.json",
                  )}
                  download
                >
                  v0.2 previous assessments
                </a>
              </li>
              <li>
                <a
                  href={sitePath("/data/releases/v0.1/predictions.json")}
                  download
                >
                  v0.1 original site snapshot
                </a>
              </li>
            </ul>
          </details>
          <Link className="text-link" href="/methodology/">
            Read scope and methodology →
          </Link>
        </div>
      </section>
      <section className="section">
        <SectionHeading index="01" title="Research coverage">
          The collection covers selected passages from Kurzweil’s books, essays
          and interviews. His retrospective helps locate forecasts. His own
          scores do not count as independent evidence of the outcomes.
        </SectionHeading>
        <details className="editorial-disclosure">
          <summary>Which editions did we check?</summary>
          <p>{attributionInfo.editionNotes}</p>
        </details>
        <div className="source-coverage-list">
          {evidenceCoverage.map((s, i) => (
            <article className="coverage-card" key={s.id}>
              <span className="coverage-index">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <div className="coverage-heading">
                  <h3>{s.source_or_corpus}</h3>
                  <span className="coverage-state">
                    {s.status.replaceAll("_", " ").toLowerCase()}
                  </span>
                </div>
                <p className="coverage-scope">{s.scope_checked}</p>
                <p>
                  {s.source_ids.map((id) => (
                    <Link className="source-id-link" key={id} href={`#${id}`}>
                      {id}
                    </Link>
                  ))}
                </p>
              </div>
            </article>
          ))}
        </div>
        <p className="footnote">
          <strong>Work still open.</strong> {remainingResearch}
        </p>
      </section>
      <section className="section">
        <SectionHeading index="02" title="Where the intake came from">
          Every starting lead is preserved so you can trace how each entry was
          checked, split, or consolidated.
        </SectionHeading>
        <div className="legacy-cards">
          {legacy.map((s) => (
            <article className="panel" key={s.id}>
              <BookOpen size={22} />
              <h3>{s.title}</h3>
              <p>
                <strong>{s.scope}</strong>
              </p>
              <p>{s.notes}</p>
              <code>{s.reference}</code>
            </article>
          ))}
        </div>
        <Link className="text-link" href="/predictions/?view=intake">
          Browse all {originalIntake.length} original intake leads →
        </Link>
      </section>
      <section className="section">
        <SectionHeading index="03" title="Source links">
          Source notes distinguish the forecast from evidence of the outcome.
          Printed page numbers can differ from the PDF viewer’s page count.
        </SectionHeading>
        <div className="source-coverage-list source-catalog">
          {evidenceSources.map((s) => (
            <article className="coverage-card" key={s.id} id={s.id}>
              <span className="coverage-index">{s.id}</span>
              <div>
                <div className="coverage-heading">
                  <h3>
                    <External href={s.url}>{s.title}</External>
                  </h3>
                  <span className="coverage-state">
                    {s.kind.replaceAll("_", " ").toLowerCase()}
                  </span>
                </div>
                <p className="coverage-scope">
                  {s.publication_date
                    ? `Published ${s.publication_date}`
                    : "Publication date unknown"}{" "}
                  · Checked {s.checked_as_of} ·{" "}
                  {(s.access_method ?? s.access ?? "not recorded")
                    .replaceAll("_", " ")
                    .toLowerCase()}
                </p>
                {s.provenance_note && <p>{s.provenance_note}</p>}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
