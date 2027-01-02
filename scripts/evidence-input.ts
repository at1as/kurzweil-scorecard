import fs from "node:fs";
import { isDeepStrictEqual } from "node:util";
import config from "../data/config.json";
import researchRaw from "../data/research/citation-supplement-2026-10-18.json";
import { citationSupplementSchema } from "../src/lib/research-supplement";
import path from "node:path";
import { createHash } from "node:crypto";
import {
  canonicalReleaseSchema,
  RELEASE_VERSIONS,
  sourceSchema,
  reconciliationSchema,
} from "../src/lib/evidence-model";
const version = config.version;
const packageDir = (v: string) =>
  `kurzweil_verification_v${v.replace(".", "_")}_package`;
const canonicalFile = `predictions.canonical.v${version}.json`;
export const evidenceFile = path.join(packageDir(version), canonicalFile);
export const sha = (file: string) =>
  createHash("sha256").update(fs.readFileSync(file)).digest("hex");
function verifyPackage(v: string) {
  const dir = packageDir(v);
  const manifest = JSON.parse(
    fs.readFileSync(path.join(dir, "MANIFEST.json"), "utf8"),
  );
  if (manifest.release !== v) throw new Error(`v${v} manifest mismatch`);
  const files = ["MANIFEST.json"];
  for (const f of manifest.files) {
    if (
      path.basename(f.name) !== f.name ||
      sha(path.join(dir, f.name)) !== f.sha256 ||
      fs.statSync(path.join(dir, f.name)).size !== f.bytes
    )
      throw new Error(`Immutable v${v} release altered: ${f.name}`);
    files.push(f.name);
  }
  return { dir, version: v, files };
}
export function loadEvidence() {
  const packages = RELEASE_VERSIONS.map(verifyPackage);
  const active = packages.find((p) => p.version === version);
  if (!active) throw new Error(`Unsupported release v${version}`);
  const read = (file: string) => {
    if (!active.files.includes(file))
      throw new Error(`Missing from release manifest: ${file}`);
    return JSON.parse(fs.readFileSync(path.join(active.dir, file), "utf8"));
  };
  const release = canonicalReleaseSchema.parse(read(canonicalFile));
  if (
    release.schema_version !== version ||
    release.as_of !== config.asOf ||
    release.full_audit_as_of !== config.fullAuditAsOf ||
    !isDeepStrictEqual(release.updated_ids, config.updatedIds) ||
    release.records_count !== release.records.length
  )
    throw new Error("Release version, review scope or record count mismatch");
  const sources = sourceSchema
    .array()
    .parse(read(release.source_registry).sources);
  const mappings = reconciliationSchema
    .array()
    .parse(read(release.legacy_map).mapping);
  const ids = new Set(release.records.map((r) => r.id)),
    sids = new Set(sources.map((s) => s.id));
  if (
    ids.size !== release.records.length ||
    new Set(release.records.map((r) => r.slug)).size !== ids.size ||
    sids.size !== sources.length
  )
    throw new Error("Duplicate release IDs/slugs/sources");
  for (const r of release.records) {
    const refs = [...r.prediction_sources, ...r.evidence].map(
      (r) => r.source_id,
    );
    refs.push(
      ...Object.values(r.interpretations!).flatMap(
        (v) => v.evidence_source_ids,
      ),
      ...(r.non_scoring_comparators ?? []).flatMap(
        (v) => v.evidence_source_ids ?? [],
      ),
    );
    if (refs.some((id) => !sids.has(id)))
      throw new Error(`${r.id}: unknown evidence source`);
    for (const view of Object.values(r.interpretations!)) {
      if (
        view.evidence_source_ids.some(
          (id) => !r.evidence.some((e) => e.source_id === id),
        )
      )
        throw new Error(`${r.id}: reading cites missing outcome evidence`);
    }
    const reviewed = config.updatedIds.includes(r.id)
      ? release.as_of
      : config.fullAuditAsOf;
    if (r.assessment.as_of !== reviewed)
      throw new Error(`${r.id}: inconsistent review date`);
  }
  if (config.updatedIds.some((id) => !ids.has(id)))
    throw new Error("Unknown record in targeted review");
  for (const m of mappings) {
    if (
      m.canonical_ids.some((id) => !ids.has(id)) ||
      [
        ...m.source_ids,
        ...(m.conditional_outcome?.evidence_source_ids ?? []),
      ].some((id) => !sids.has(id))
    )
      throw new Error(`${m.legacy_id}: invalid reconciliation link`);
    if (
      !m.outcome_disposition_complete ||
      m.as_of !==
        (m.canonical_ids.some((id) => config.updatedIds.includes(id))
          ? release.as_of
          : config.fullAuditAsOf) ||
      m.canonical_version !== version
    )
      throw new Error(`${m.legacy_id}: incomplete outcome disposition`);
  }
  const supplement = citationSupplementSchema.parse(researchRaw);
  if (supplement.outcome_cutoff !== release.full_audit_as_of)
    throw new Error("Supplement outcome cutoff mismatch");
  const mergedIds = new Set(sources.map((s) => s.id));
  for (const s of supplement.sources) {
    if (mergedIds.has(s.id))
      throw new Error(`Supplement source collision: ${s.id}`);
    mergedIds.add(s.id);
  }
  const checked = new Set<string>();
  for (const c of supplement.citations) {
    const key = `${c.record_id}:${c.source_id}`;
    if (checked.has(key))
      throw new Error(`Repeated supplement citation: ${key}`);
    checked.add(key);
    const r = release.records.find((r) => r.id === c.record_id);
    if (!r || !mergedIds.has(c.source_id))
      throw new Error(`Invalid supplement reference: ${key}`);
    if (
      !r.evidence.some((e) => e.source_id === c.source_id) &&
      !supplement.sources.some((s) => s.id === c.source_id)
    )
      throw new Error(`Supplement citation is not evidence for ${key}`);
  }
  return {
    release,
    packages,
    sources: [...sources, ...supplement.sources],
    mappings,
    supplement,
  };
}
