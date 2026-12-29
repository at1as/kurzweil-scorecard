import { AS_OF, AS_OF_LABEL, predictions } from "@/lib/data";
import { claim, LABELS } from "@/lib/model";
import { evidenceSummary } from "@/lib/evidence-summary";
import { EvidenceLink } from "./evidence-panel";

/** A complete, linkable HTML reading view independent of client-side pagination. */
export function ForecastIndex() {
  return (
    <details className="forecast-index" id="forecast-index">
      <summary>Read all {predictions.length} forecasts with sources</summary>
      <p>
        This text index includes every curated forecast, regardless of the
        filters above. It gives our Balanced reasoning through {AS_OF_LABEL}.
        Only forecasts whose deadlines have passed contribute to the rates.
      </p>
      {predictions.map((p) => {
        const { views, attribution } = evidenceSummary(p, AS_OF);
        const view = views.reference;
        const source = attribution ?? p.sources[0];
        return (
          <article key={p.id} id={`forecast-${p.id}`}>
            <h2>
              <span>
                <a href={`#forecast-${p.id}`}>{p.id}</a>
                {" · "}
                {view.deadline ?? "Undated"}
                {" · "}
                {p.category}
              </span>
              {claim(p)}
            </h2>
            <div>
              <p className="index-grade">
                <span>Literal · {LABELS[views.strict.verdict]}</span>{" "}
                <span>Balanced · {LABELS[view.verdict]}</span>{" "}
                <span>Charitable · {LABELS[views.broader.verdict]}</span>
              </p>
              {view.rationale && <p>{view.rationale}</p>}
              <cite>
                {attribution?.excerpt && <>“{attribution.excerpt}” </>}
                {source.url && (
                  <a href={source.url}>
                    {attribution?.source ?? p.sources[0].title}
                  </a>
                )}
                {source.locator && <> · {source.locator}</>}
                {attribution?.corroboration && (
                  <>
                    {" "}
                    ·{" "}
                    <a href={attribution.corroboration.url}>
                      {attribution.corroboration.label}
                    </a>
                  </>
                )}
                {attribution?.context && <span> {attribution.context}</span>}
              </cite>
              <cite>
                {view.evidence.map((e) => (
                  <span key={e.id}>
                    <a href={e.url}>{e.title.replaceAll("*", "")}</a>
                    {" · "}
                  </span>
                ))}
                <EvidenceLink predictionId={p.id}>Review {p.id}</EvidenceLink>
              </cite>
            </div>
          </article>
        );
      })}
    </details>
  );
}
