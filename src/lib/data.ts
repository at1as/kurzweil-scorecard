import supplementRaw from "../../data/research/citation-supplement-2026-10-18.json";
import type { CitationSupplement } from "./research-supplement";
import raw from "../../data/generated/predictions.json";
import reviewed from "../../data/generated/reviewed.json";
import spec from "../../data/generated/specification.json";
import config from "../../data/config.json";
import sourceData from "../../kurzweil_verification_v0_6_package/sources.v0.6.json";
import mappingData from "../../kurzweil_verification_v0_6_package/legacy-reconciliation.v0.6.json";
import coverageData from "../../kurzweil_verification_v0_6_package/source-coverage.v0.6.json";
import previousMapping from "../../kurzweil_verification_v0_2/legacy-reconciliation.v0.2.json";
import type { Prediction } from "./model";
export const predictions = reviewed as Prediction[];
export const reconciliation = mappingData.mapping;
export const originalIntake: Prediction[] = (raw as Prediction[]).map((p) => {
  const mapping = reconciliation.find((m) => m.legacy_id === p.id)!;
  return {
    ...p,
    reconciliation: mapping as Prediction["reconciliation"],
    research: {
      ...p.research,
      history: [
        ...p.research.history,
        {
          date: "2026-10-14",
          note: `Evidence v0.2: ${previousMapping.mapping.find((m) => m.legacy_id === p.id)?.reason}`,
        },
        {
          date: config.fullAuditAsOf,
          note: `${mapping.action}: ${mapping.reason} Original record retained; no automatic redirect or score inherited.`,
        },
        ...(mapping.as_of === config.fullAuditAsOf
          ? []
          : [
              {
                date: mapping.as_of,
                note: "Updated the linked assessment. The original lead stays unscored.",
              },
            ]),
      ],
    },
  };
});
export const allRecords = [...predictions, ...originalIntake];
export const release = {
  id: config.version,
  disclosure:
    "AI-assisted editorial assessments. We distinguish forecast wording from evidence of the outcome. The original print editions still need independent checks.",
};
export const researchSupplement = supplementRaw as CitationSupplement;
export const evidenceSources = [
  ...sourceData.sources,
  ...researchSupplement.sources,
] as import("./evidence-model").EvidenceSource[];
export const remainingResearch = coverageData.remaining;
export const evidenceCoverage = coverageData.covered_sources.map((s) => ({
  id: s.source_id,
  source_or_corpus:
    sourceData.sources.find((x) => x.id === s.source_id)?.title ?? s.source_id,
  status: s.state,
  scope_checked: "note" in s ? s.note : "Selected source passages reviewed.",
  source_ids: [s.source_id],
}));
export const categories = spec.categories;
export const coverage = spec.coverage;
export const AS_OF = config.asOf;
export const dateLabel = (date: string) =>
  new Date(`${date}T12:00:00Z`).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
export const AS_OF_LABEL = dateLabel(AS_OF);
export const AUDIT_LABEL = dateLabel(config.fullAuditAsOf);
export const REVIEW_LABEL = `Full audit ${AUDIT_LABEL} · ${config.updatedIds.join(", ")} updated ${AS_OF_LABEL}`;
export const datasetVersion = config.version;
