import { attributionFor } from "@/lib/attribution";
import { ForecastExcerpt } from "@/components/forecast-excerpt";
import { pageMetadata } from "@/lib/site-meta";
import Link from "next/link";
import { InterpretationPanels } from "@/components/interpretation-panels";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowUpRight, Check, Minus, FileText } from "lucide-react";
import { predictions, evidenceSources, AS_OF, dateLabel } from "@/lib/data";
import {
  EvidenceContext,
  LegacyRelations,
  SourceProvenance,
} from "@/components/evidence-context";
import { claim, TYPE_LABELS } from "@/lib/model";
import {
  driftLabel,
  driftYears,
  eligibleRecords,
  forecastHorizon,
  verdict,
} from "@/lib/scoring";
import { scorecardUrl } from "@/lib/filters";
import {
  Badge,
  Eyebrow,
  External,
  Notice,
  SectionHeading,
} from "@/components/ui";
export const dynamicParams = false;
const EXPORT_PLACEHOLDER_ID = "__internal";
export function generateStaticParams() {
  if (process.env.PUBLIC_SITE_EXPORT === "1")
    return [{ id: EXPORT_PLACEHOLDER_ID }];
  return predictions.map((p) => ({ id: p.id }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  if (process.env.PUBLIC_SITE_EXPORT === "1") return {};
  const { id } = await params;
  const p = predictions.find((p) => p.id === id);
  return pageMetadata(
    `/predictions/${id}/`,
    p ? `${id}: ${claim(p)}` : "Prediction not found",
    p
      ? `Evidence and assessment for Ray Kurzweil forecast ${id}: ${claim(p)}`
      : undefined,
  );
}
export default async function PredictionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  if (process.env.PUBLIC_SITE_EXPORT === "1") return null;
  const { id } = await params;
  const p = predictions.find((p) => p.id === id);
  if (!p?.release) notFound();
  const release = p.release;
  const status = verdict(p, AS_OF);
  const source = p.sources[0];
  const eligible = eligibleRecords(predictions, AS_OF).some(
    (r) => r.id === p.id,
  );
  const related = predictions.filter(
    (other) =>
      other.id !== p.id &&
      ((p.familyId && other.familyId === p.familyId) ||
        (p.parentStatementId &&
          other.parentStatementId === p.parentStatementId)),
  );
  const referencedSourceIds = new Set([
    ...Object.values(release.interpretations ?? {}).flatMap(
      (v) => v.evidence_source_ids,
    ),
    ...(release.non_scoring_comparators ?? []).flatMap(
      (c) => c.evidence_source_ids ?? [],
    ),
  ]);
  const sourceUrls = Object.fromEntries(
    evidenceSources
      .filter((s) => referencedSourceIds.has(s.id))
      .map((s) => [s.id, s.url]),
  );
  const checks = [
    {
      name: "Text confirmed in listed source",
      done:
        release.source_verification.state ===
          "TEXT_CONFIRMED_IN_LISTED_SOURCE" ||
        release.source_verification.state === "PENGUIN_TEXT_CHECKED",
    },
    {
      name: "Original book edition independently collated",
      done: release.publication.original_book_edition_checked,
    },
    {
      name: "Editorial assessment supplied",
      done: ["ASSESSED", "EDITORIAL_ASSESSMENT_COMPLETE"].includes(
        release.assessment.review_state,
      ),
    },
    { name: "Eligible for default deadline statistics", done: eligible },
  ];
  return (
    <div className="container page-container detail-page">
      <Link className="back-link" href="/predictions/">
        <ArrowLeft size={15} />
        Back to the scorecard
      </Link>
      <div className="detail-intro">
        <Eyebrow>
          {p.id}
          <span className="eyebrow-divider">/</span>
          <Link href={scorecardUrl({ category: p.category })}>
            {p.category}
          </Link>
        </Eyebrow>
        <h1>{claim(p)}</h1>
        <div className="detail-meta">
          <span className="micro-label">Balanced reading</span>
          <Badge verdict={status} disputed={p.assessment.disputed} />
          <span>Reviewed · {dateLabel(release.assessment.as_of)}</span>
        </div>
      </div>
      <details className="editorial-disclosure detail-research-context">
        <summary>Source confidence & research status</summary>
        <EvidenceContext p={p} />
      </details>
      <div className="detail-grid">
        <div className="detail-main">
          <InterpretationPanels p={p} sourceUrls={sourceUrls} />
          <section className="detail-section">
            <SectionHeading
              index="01"
              title="The forecast and its attribution"
            />
            <div className="quote-panel">
              <span className="micro-label">
                {p.wordingKind.replaceAll("_", " ")}
              </span>
              <p className="claim-text">{p.importedClaim}</p>
            </div>
            <ForecastExcerpt attribution={attributionFor(p.id)} />
            <div className="source-list">
              {p.sources.map((s) => (
                <div className="source-reference" key={`${s.id}-${s.locator}`}>
                  <FileText size={19} />
                  <div>
                    <strong>{s.title.replace(/\*/g, "")}</strong>
                    <p>
                      {s.sourceDate
                        ? `Source published ${s.sourceDate}`
                        : "Publication date unknown"}
                      <br />
                      {s.locator ??
                        "Page, edition, or timestamp not yet established"}
                    </p>
                    <SourceProvenance id={s.id} />
                    {s.url && (
                      <External href={s.url}>Open listed source</External>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <dl className="detail-fields">
              <div>
                <dt>Normalized claim</dt>
                <dd>
                  {p.normalizedClaim ??
                    "Not established. The testable claim will be written after the original wording is checked."}
                </dd>
              </div>
              <div>
                <dt>Success criteria</dt>
                <dd>{release.success_criteria}</dd>
              </div>
              <div>
                <dt>Claim type</dt>
                <dd>{TYPE_LABELS[p.claimType]}</dd>
              </div>
            </dl>
          </section>
          <section className="detail-section">
            <SectionHeading index="02" title="Timeline" />
            <div className="timeline">
              <div>
                <span className="timeline-dot" />
                <span className="micro-label">PREDICTION MADE</span>
                <strong>{source.publicationYear ?? "Unknown"}</strong>
                <small>
                  {source.publicationYearVerified
                    ? "Confirmed publication"
                    : "Attributed forecast year; original edition not collated"}
                </small>
              </div>
              <div>
                <span className="timeline-dot" />
                <span className="micro-label">ORIGINAL TARGET</span>
                <strong>
                  {p.deadline.exactDate ??
                    p.deadline.year ??
                    p.deadline.originalText}
                </strong>
                <small>
                  {p.deadline.precision === "UNCONFIRMED"
                    ? "No exact deadline used in statistics"
                    : "Deadline supplied by this assessment"}
                </small>
              </div>
              <div>
                <span className="timeline-dot" />
                <span className="micro-label">FULL REALIZATION</span>
                <strong>
                  {p.assessment.firstAchievementYear ??
                    (release.assessment.full_achievement_documented_by_year
                      ? `By ${release.assessment.full_achievement_documented_by_year}`
                      : "—")}
                </strong>
                <small>
                  {p.assessment.firstAchievementYear
                    ? `Drift: ${driftLabel(driftYears(p, AS_OF))}`
                    : release.assessment.full_achievement_documented_by_year
                      ? "Evidence bound, not first achievement year"
                      : "No achievement year established"}
                </small>
              </div>
            </div>
            {release.timing && (
              <p className="timing-note">
                <strong>{release.timing.kind.replaceAll("_", " ")}:</strong>{" "}
                {release.timing.label ||
                  (p.assessment.atReview !== "FULL" && eligible
                    ? `Full realization unestablished as of ${release.assessment.as_of}`
                    : "No first-achievement date established.")}
              </p>
            )}
            {release.target.interpretation && (
              <p className="footnote">{release.target.interpretation}</p>
            )}
            <div className="outcome-comparison">
              <div>
                <span>Outcome at original deadline</span>
                <strong>
                  {(
                    release.assessment.at_deadline ?? p.assessment.atDeadline
                  ).replaceAll("_", " ")}
                </strong>
              </div>
              <div>
                <span>Outcome at review</span>
                <strong>
                  {(
                    release.assessment.at_review ?? p.assessment.atReview
                  ).replaceAll("_", " ")}
                </strong>
              </div>
            </div>
            <p className="footnote">
              Supplied target wording: {p.deadline.originalText}.{" "}
              {p.deadline.precision === "UNCONFIRMED"
                ? "No confirmed date is used in calculations."
                : "The original deadline is preserved if a later forecast revises it."}{" "}
              Forecast horizon:{" "}
              {forecastHorizon(p) === null
                ? "not established"
                : `${forecastHorizon(p)} years`}
              . Drift is a calendar-year difference, not a precise elapsed
              duration.
            </p>
          </section>
          <section className="detail-section">
            <SectionHeading index="03" title="The evidence" />
            {p.evidence.length ? (
              <div className="evidence-list">
                {p.evidence.map((e) => (
                  <article key={e.id}>
                    <span className="micro-label">
                      {e.stance} ·{" "}
                      {e.publishedAt ?? "Publication date not recorded"}
                    </span>
                    <h3>
                      <External href={e.url}>{e.title}</External>
                    </h3>
                    <p>{e.note}</p>
                    <small>Source checked as of {e.accessedAt}</small>
                    {e.sourceId && (
                      <SourceProvenance id={e.sourceId} omitNote={e.note} />
                    )}
                  </article>
                ))}
              </div>
            ) : (
              <div className="evidence-empty">
                <FileText size={24} />
                <h3>No outcome evidence has been verified</h3>
                <p>
                  Legacy ratings are preserved in the source package. They have
                  not been accepted as evidence for this assessment.
                </p>
              </div>
            )}
            <h3 className="subheading">Capability, adoption, and timing</h3>
            <p>
              A related breakthrough is not automatically fulfillment. Review
              must check the actual capability, how widely it was required to be
              used, the specified technology, and the original deadline. A
              prototype cannot establish a claim about routine or widespread
              use.
            </p>
            {p.assessment.alternativeInterpretation && (
              <Notice>
                <strong>Alternative interpretation:</strong>{" "}
                {p.assessment.alternativeInterpretation}
              </Notice>
            )}
          </section>
          <section className="detail-section">
            <SectionHeading index="04" title="Research notes & history" />
            <p>{p.research.notes}</p>
            <LegacyRelations p={p} />
            {p.research.unresolvedQuestions.length > 0 && (
              <>
                <h3 className="subheading">Open questions</h3>
                <ul className="question-list">
                  {p.research.unresolvedQuestions.map((q) => (
                    <li key={q}>{q}</li>
                  ))}
                </ul>
              </>
            )}
            <dl className="provenance-fields">
              <div>
                <dt>Imported from</dt>
                <dd>
                  {p.provenance.inputFile}
                  {p.provenance.row ? ` · CSV row ${p.provenance.row}` : ""}
                </dd>
              </div>
              <div>
                <dt>Legacy identifier</dt>
                <dd>{p.provenance.legacyId ?? "None"}</dd>
              </div>
              <div>
                <dt>Forecast family</dt>
                <dd>{p.familyId ?? "Not assigned"}</dd>
              </div>
              <div>
                <dt>Parent statement</dt>
                <dd>{p.parentStatementId ?? "Not assigned"}</dd>
              </div>
              <div>
                <dt>File checksum</dt>
                <dd className="checksum">
                  {p.provenance.inputSha256 || "Not recorded"}
                </dd>
              </div>
            </dl>
            <details className="raw-data">
              <summary>Inspect preserved source fields</summary>
              <dl>
                {Object.entries(p.provenance.raw).map(([key, value]) => (
                  <div key={key}>
                    <dt>{key}</dt>
                    <dd>{value || "(blank)"}</dd>
                  </div>
                ))}
              </dl>
            </details>
            {p.research.history.length > 0 && (
              <div>
                <h3 className="subheading">Review history</h3>
                {p.research.history.map((h, i) => (
                  <p key={i}>
                    <time>{h.date}</time> — {h.note}
                  </p>
                ))}
              </div>
            )}
          </section>
          <section className="detail-section">
            <SectionHeading title="Related forecasts" />
            {related.length ? (
              related.map((other) => (
                <Link
                  className="related-row"
                  key={other.id}
                  href={`/predictions/${other.id}/`}
                >
                  <span className="mono">{other.id}</span>
                  {claim(other)}
                  <ArrowUpRight size={16} />
                </Link>
              ))
            ) : (
              <p className="muted">
                No forecast family has been resolved for this record. Related
                statements and revised deadlines will be linked during research.
              </p>
            )}
          </section>
        </div>
        <aside className="assessment-panel">
          <Eyebrow>BALANCED READING</Eyebrow>
          <Badge verdict={status} disputed={p.assessment.disputed} />
          <p>
            {p.assessment.rationale ??
              "The original source and outcome have not been verified. No accuracy judgment has been assigned."}
          </p>
          <dl>
            <div>
              <dt>Review state</dt>
              <dd>{p.assessment.state.replaceAll("_", " ")}</dd>
            </div>
            <div>
              <dt>Outcome confidence</dt>
              <dd>{p.assessment.confidence ?? "Not assessed"}</dd>
            </div>
            <div>
              <dt>Last reviewed</dt>
              <dd>{p.assessment.lastReviewedAt ?? "Not yet reviewed"}</dd>
            </div>
            <div>
              <dt>Reviewer</dt>
              <dd>{p.assessment.reviewer ?? "Not assigned"}</dd>
            </div>
            <div>
              <dt>In selected due denominator</dt>
              <dd>{eligible ? "Yes" : "No"}</dd>
            </div>
            <div>
              <dt>Curated forecast version</dt>
              <dd>{p.canonical ? "Yes" : "No"}</dd>
            </div>
          </dl>
          {p.assessment.exclusionReason && (
            <p>
              <strong>Exclusion:</strong> {p.assessment.exclusionReason}
            </p>
          )}
          <h3>Source & review checklist</h3>
          <ul className="checklist">
            {checks.map((check) => (
              <li key={check.name}>
                {check.done ? <Check size={16} /> : <Minus size={16} />}
                <span>{check.name}</span>
                <span className="sr-only">
                  {check.done ? "Complete" : "Incomplete"}
                </span>
              </li>
            ))}
          </ul>
          <Link className="text-link" href="/methodology/">
            Understand the rubric <ArrowUpRight size={14} />
          </Link>
        </aside>
      </div>
    </div>
  );
}
