import Link from "next/link";
import { evidenceSources, release, researchSupplement } from "@/lib/data";
import type { Prediction } from "@/lib/model";
import { Notice } from "./ui";
import { EvidenceLink } from "./evidence-panel";
export function SourceProvenance({
  id,
  omitNote,
}: {
  id: string;
  omitNote?: string;
}) {
  const s = evidenceSources.find((s) => s.id === id);
  if (!s) return null;
  const prov = s.provenance_note.trim();
  const showNote = Boolean(prov) && !(omitNote && omitNote.includes(prov));
  return (
    <div className="source-provenance">
      <span className="micro-label">{s.kind.replaceAll("_", " ")}</span>
      <p>
        Source publication: {s.publication_date ?? "not recorded"} · Access:{" "}
        {(s.access_method ?? s.access ?? "not recorded")
          .replaceAll("_", " ")
          .toLowerCase()}
      </p>
      {showNote && <p>{s.provenance_note}</p>}
      {researchSupplement.citations.some((c) => c.source_id === id) &&
        s.checked_as_of !== researchSupplement.checked_at && (
          <p>
            Section locator and support checked {researchSupplement.checked_at}{" "}
            in the citation supplement.
          </p>
        )}
      <Link href={`/sources/#${s.id}`}>Catalog entry {s.id}</Link>
    </div>
  );
}
export function EvidenceContext({ p }: { p: Prediction }) {
  const r = p.release;
  if (!r) return null;
  return (
    <div className="release-context">
      <Notice>
        <strong>Editorial paraphrase · evidence v{release.id}.</strong>{" "}
        {release.disclosure}
        <p>
          Source state: {r.source_verification.state.replaceAll("_", " ")}.{" "}
          {r.source_verification.state.startsWith("REPORTED_ATTRIBUTION") && (
            <strong>
              Provisional secondary attribution; original transcript not
              checked.
            </strong>
          )}
        </p>
      </Notice>
      <dl className="detail-fields confidence-fields">
        <div>
          <dt>Attribution confidence</dt>
          <dd>{r.attribution_confidence}</dd>
        </div>
        <div>
          <dt>Outcome confidence · deadline / review</dt>
          <dd>
            {r.outcome_confidence?.at_deadline} /{" "}
            {r.outcome_confidence?.at_review}
          </dd>
        </div>
        <div>
          <dt>Timing confidence / kind</dt>
          <dd>
            {r.timing_confidence} · {r.timing?.kind.replaceAll("_", " ")}
          </dd>
        </div>
        <div>
          <dt>Population</dt>
          <dd>{r.population_scope}</dd>
        </div>
      </dl>
    </div>
  );
}
export function LegacyRelations({ p }: { p: Prediction }) {
  if (!p.release?.legacy_relations.length) return null;
  return (
    <div className="history-links">
      <h3 className="subheading">Original leads & relationship history</h3>
      <p>
        Original routes and wording are retained. Related versions do not
        replace an earlier unlocated forecast.
      </p>
      {p.release.legacy_relations.map((rel) => (
        <div key={rel.legacy_id}>
          <EvidenceLink className="related-row" predictionId={rel.legacy_id}>
            <span className="mono">{rel.legacy_id}</span>
            {rel.relation.replaceAll("_", " ")}
          </EvidenceLink>
        </div>
      ))}
    </div>
  );
}
