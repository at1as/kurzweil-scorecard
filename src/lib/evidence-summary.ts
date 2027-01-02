import { evidenceSources } from "./data";
import { attributionFor } from "./attribution";
import { claim, type Prediction } from "./model";
import { READINGS, type Reading } from "./evidence-model";
import {
  deadlineOutcome,
  reviewOutcome,
  selectReading,
} from "./interpretations";
import { eligibleRecords, verdict } from "./scoring";

/** A compact, read-only view of the existing assessments; no new judgments. */
export function evidenceSummary(p: Prediction, asOf: string) {
  // Some citations belong to one reading. Keep shared context and supplemental
  // research even when those IDs were never assigned to an individual reading.
  const assigned = new Set(
    Object.values(p.release?.interpretations ?? {}).flatMap(
      (v) => v.evidence_source_ids,
    ),
  );
  const views = Object.fromEntries(
    READINGS.map((reading) => {
      const selected = selectReading(p, reading);
      const interpretation = p.release?.interpretations?.[reading];
      return [
        reading,
        {
          verdict: verdict(selected, asOf),
          deadline: selected.deadline.year,
          criterion: selected.successCriteria,
          rationale: selected.assessment.rationale,
          atDeadline: deadlineOutcome(selected),
          atReview: reviewOutcome(selected),
          eligible: eligibleRecords([selected], asOf).length > 0,
          changedConditions:
            interpretation?.relaxed_or_changed_conditions ?? [],
          evidence: p.evidence.filter(
            ({ sourceId }) =>
              !sourceId ||
              !assigned.has(sourceId) ||
              interpretation?.evidence_source_ids.includes(sourceId),
          ),
        },
      ];
    }),
  ) as Record<
    Reading,
    {
      verdict: ReturnType<typeof verdict>;
      deadline: number | null;
      criterion: string | null;
      rationale: string | null;
      atDeadline: string;
      atReview: string;
      eligible: boolean;
      changedConditions: string[];
      evidence: Prediction["evidence"];
    }
  >;
  return {
    id: p.id,
    claim: claim(p),
    category: p.category,
    asOf: p.assessment.lastReviewedAt ?? p.reconciliation?.as_of ?? asOf,
    attribution: p.release ? attributionFor(p.id) : undefined,
    forecastYear: p.release?.publication.forecast_year,
    revisions: p.release?.revision_history?.map((h) => ({
      version: h.from_version,
      verdict: String(h.previous_assessment.verdict ?? "Earlier assessment"),
      reason: h.change_reason,
    })),
    originalWording: p.originalWording ?? p.importedClaim,
    wordingKind: p.wordingKind,
    sources: p.sources,
    hasInterpretations: Boolean(p.release?.interpretations),
    sourceCaveat: p.release?.source_verification
      .book_text_not_independently_collated
      ? "Edition details apply to the cited text. First-print pagination has not been verified."
      : p.wordingKind === "UNVERIFIED_PARAPHRASE"
        ? "This is an imported lead. Its wording and attribution have not been verified."
        : "Claims are shown as paraphrases unless identified as a verified quotation.",
    legacy: p.reconciliation
      ? {
          reason: p.reconciliation.reason,
          canonicalIds: p.reconciliation.canonical_ids,
          conditionalSources:
            p.reconciliation.conditional_outcome?.evidence_source_ids?.map(
              (id) => {
                const source = evidenceSources.find((s) => s.id === id);
                if (!source)
                  throw new Error(`${p.id} cites unknown source ${id}`);
                return {
                  id,
                  title: source.title,
                  url: source.url,
                  checkedAsOf: source.checked_as_of,
                };
              },
            ),
        }
      : null,
    views,
  };
}
export type EvidenceSummary = ReturnType<typeof evidenceSummary>;
