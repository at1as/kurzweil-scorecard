import fs from "node:fs";
import { fullAuditAsOf, updatedIds } from "../data/config.json";
import { attributionFor, attributionInfo } from "../src/lib/attribution";
import { applyCitationSupplement } from "../src/lib/research-supplement";
import { isDeepStrictEqual } from "node:util";
import { adaptEvidence } from "../src/lib/evidence";
import { validateDataset } from "../src/lib/validation";
import { summarize } from "../src/lib/scoring";
import { commonCohort, selectReading } from "../src/lib/interpretations";
import { READINGS } from "../src/lib/evidence-model";
import { evidenceFile, loadEvidence, sha } from "./evidence-input";
import type { Prediction } from "../src/lib/model";
export function publicPrediction(p: Prediction) {
  const attribution = attributionFor(p.id);
  return attribution ? { ...p, attribution } : p;
}
export function publicMetrics(
  records: Prediction[],
  asOf: string,
  release: string,
) {
  const types = [...new Set(records.map((p) => p.claimType))].sort();
  const perReading = <T>(project: (rows: Prediction[]) => T) =>
    Object.fromEntries(
      READINGS.map((mode) => [
        mode,
        project(records.map((p) => selectReading(p, mode))),
      ]),
    );
  return {
    asOf,
    fullAuditAsOf,
    updatedIds,
    release,
    scope:
      "Selected forecasts only. Intake records and alternative comparisons are excluded.",
    views: perReading((rows) => summarize(rows, asOf)),
    commonCohort: perReading((rows) => summarize(commonCohort(rows), asOf)),
    byClaimType: perReading((rows) =>
      Object.fromEntries(
        types.map((type) => [
          type,
          summarize(
            rows.filter((p) => p.claimType === type),
            asOf,
          ),
        ]),
      ),
    ),
  };
}
export function importEvidence(
  intake: Prediction[],
  categories: string[],
  asOf: string,
  intakeHash: string,
) {
  const { release, sources, mappings, supplement, packages } = loadEvidence();
  if (release.as_of !== asOf) throw new Error("Snapshot mismatch");
  if (
    mappings.length !== intake.length ||
    new Set(mappings.map((m) => m.legacy_id)).size !== intake.length
  )
    throw new Error("Incomplete intake mapping");
  for (const m of mappings) {
    const original = intake.find((p) => p.id === m.legacy_id);
    if (
      !original ||
      m.raw_import_sha256 !== intakeHash ||
      m.original_prediction !== original.importedClaim ||
      m.original_target_text !== original.deadline.originalText
    )
      throw new Error(`${m.legacy_id}: altered original intake`);
  }
  const previous = JSON.parse(
    fs.readFileSync(
      "kurzweil_verification_v0_2/predictions.canonical.v0.2.json",
      "utf8",
    ),
  ).records;
  for (const p of previous) {
    const preserved = release.records.some((r) =>
      r.revision_history?.some((h) =>
        isDeepStrictEqual(h.previous_assessment, p.assessment),
      ),
    );
    if (!preserved) throw new Error(`${p.id}: missing v0.2 assessment history`);
  }
  const evidenceHash = sha(evidenceFile);
  const records = validateDataset(
    release.records.map((r) =>
      applyCitationSupplement(
        adaptEvidence(r, sources, evidenceFile, evidenceHash),
        supplement,
      ),
    ),
    categories,
    asOf,
  );
  fs.writeFileSync(
    "data/generated/reviewed.json",
    JSON.stringify(records, null, 2) + "\n",
  );
  fs.writeFileSync(
    "public/data/predictions.json",
    JSON.stringify(
      {
        asOf,
        fullAuditAsOf,
        updatedIds,
        release: release.schema_version,
        researchSupplement: {
          id: supplement.id,
          checkedAt: supplement.checked_at,
          outcomeCutoff: supplement.outcome_cutoff,
        },
        scope: "This selected collection does not measure lifetime accuracy.",
        forecastAttribution: attributionInfo,
        predictions: records.map(publicPrediction),
      },
      null,
      2,
    ) + "\n",
  );
  fs.writeFileSync(
    "public/data/metrics.json",
    JSON.stringify(
      publicMetrics(records, asOf, release.schema_version),
      null,
      2,
    ) + "\n",
  );
  fs.mkdirSync("public/data/research", { recursive: true });
  fs.copyFileSync(
    "data/research/citation-supplement-2026-10-18.json",
    "public/data/research/citation-supplement-2026-10-18.json",
  );
  for (const pkg of packages) {
    const destination = `public/data/releases/v${pkg.version}`;
    fs.mkdirSync(destination, { recursive: true });
    for (const file of pkg.files)
      fs.copyFileSync(`${pkg.dir}/${file}`, `${destination}/${file}`);
  }
  fs.cpSync("data/releases/v0.2", "public/data/releases/v0.2/site-snapshot", {
    recursive: true,
  });
  console.log(
    `Evidence v${release.schema_version}: ${records.length} canonical versions; ${mappings.length} original intake summaries retained; ${summarize(records, asOf).eligible} balanced-eligible.`,
  );
}
