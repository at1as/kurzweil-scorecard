"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowUpRight, Check, Copy, X } from "lucide-react";
import { READINGS, type Reading } from "@/lib/evidence-model";
import type { EvidenceSummary } from "@/lib/evidence-summary";
import {
  isLegacyId,
  recordUrl,
  type Selection,
} from "@/lib/evidence-navigation";
import { sitePath } from "@/lib/site-path";
import { PUBLIC_READINGS } from "@/lib/publication";
import { Badge, External } from "./ui";
import { ForecastExcerpt } from "./forecast-excerpt";
import { EvidenceLink } from "./evidence-link";
const cache = new Map<string, EvidenceSummary>();
const readings: readonly Reading[] = READINGS;
const PUBLIC_EXPORT = process.env.NEXT_PUBLIC_SITE_EXPORT === "1";

function outcomeLabel(outcome: string) {
  const labels: Record<string, string> = {
    FULFILLED: "Fulfilled",
    FULL: "Fulfilled",
    PARTLY_FULFILLED: "Partly fulfilled",
    PARTIAL: "Partly fulfilled",
    NOT_FULFILLED: "Not fulfilled",
    NOT_DUE: "Not yet due",
    UNDATED: "No deadline",
    UNREVIEWED: "Unreviewed",
    UNASSESSABLE: "Unscorable",
  };
  return labels[outcome] ?? outcome.toLowerCase().replaceAll("_", " ");
}
export function EvidencePanel({
  selection,
  onClose,
  onReading,
  returnFocus,
}: {
  selection: Selection;
  onClose: () => void;
  onReading: (reading: Reading) => void;
  returnFocus: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const [record, setRecord] = useState<EvidenceSummary | null>(
    cache.get(selection.id) ?? null,
  );
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [copyStatus, setCopyStatus] = useState("");
  const restoreFocus = useRef(returnFocus);
  useEffect(() => {
    const element = dialog.current!;
    const body = document.body;
    const scroll = { x: window.scrollX, y: window.scrollY };
    const previousRestoration = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    const previousStyle = {
      position: body.style.position,
      top: body.style.top,
      left: body.style.left,
      width: body.style.width,
      paddingRight: body.style.paddingRight,
    };
    const gutter = window.innerWidth - document.documentElement.clientWidth;
    body.style.position = "fixed";
    body.style.top = `-${scroll.y}px`;
    body.style.left = `-${scroll.x}px`;
    body.style.width = "100%";
    body.style.paddingRight = `${gutter}px`;
    element.showModal();
    return () => {
      element.close();
      Object.assign(body.style, previousStyle);
      window.scrollTo({ left: scroll.x, top: scroll.y, behavior: "instant" });
      // History traversal can focus a URL fragment after React closes the dialog.
      // Restore the initiating row once that browser navigation has finished.
      requestAnimationFrame(() => {
        window.history.scrollRestoration = previousRestoration;
        if (!document.querySelector("dialog[open]")) {
          window.scrollTo({
            left: scroll.x,
            top: scroll.y,
            behavior: "instant",
          });
          restoreFocus.current();
        }
      });
    };
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    setFailed(false);
    content.current?.scrollTo({ top: 0, behavior: "instant" });
    dialog.current
      ?.querySelector<HTMLButtonElement>(".evidence-close")
      ?.focus({ preventScroll: true });
    const cached = cache.get(selection.id);
    setRecord(cached ?? null);
    if (!cached) {
      fetch(sitePath(`/evidence/${selection.id}/summary.json`), {
        signal: controller.signal,
      })
        .then((response) => {
          if (!response.ok) throw new Error("Unavailable");
          return response.json() as Promise<EvidenceSummary>;
        })
        .then((value) => {
          if (!controller.signal.aborted) {
            cache.set(value.id, value);
            setRecord(value);
          }
        })
        .catch(() => {
          if (!controller.signal.aborted) setFailed(true);
        });
    }
    return () => controller.abort();
  }, [selection.id, attempt]);
  const current = record?.id === selection.id ? record : null;
  const view = current?.views[selection.reading];
  const conditional = current?.legacy?.conditionalSources;
  const sources = conditional?.length ? conditional : view?.evidence;
  const fullUrl = recordUrl(selection);
  const hasFullRecord = !PUBLIC_EXPORT && !isLegacyId(selection.id);
  const copyRequest = useRef(0);
  useEffect(() => {
    setCopyStatus("");
    copyRequest.current++;
  }, [fullUrl]);
  async function copyLink() {
    const request = ++copyRequest.current;
    try {
      await navigator.clipboard.writeText(
        new URL(fullUrl, window.location.origin).href,
      );
      if (request === copyRequest.current) setCopyStatus("Link copied");
    } catch {
      if (request !== copyRequest.current) return;
      setCopyStatus(
        !hasFullRecord
          ? "Could not copy. Copy the URL from your address bar."
          : "Could not copy. Use the full record link below.",
      );
    }
  }
  return (
    <dialog
      ref={dialog}
      className="evidence-drawer"
      aria-labelledby="evidence-heading"
      onKeyDown={(event) => {
        if (event.key !== "Tab") return;
        const controls = Array.from(
          event.currentTarget.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), select:not([disabled]), input:not([disabled]), textarea:not([disabled]), summary, [tabindex="0"]',
          ),
        ).filter((element) => element.getClientRects().length > 0);
        const first = controls[0],
          last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const rect = event.currentTarget.getBoundingClientRect();
        if (
          event.clientX < rect.left ||
          event.clientX > rect.right ||
          event.clientY < rect.top ||
          event.clientY > rect.bottom
        )
          onClose();
      }}
    >
      <header className="evidence-drawer-toolbar">
        <span>Prediction & evidence</span>
        <button
          type="button"
          onClick={onClose}
          className="evidence-close"
          aria-label="Close evidence — back to predictions"
        >
          <X className="evidence-close-desktop" size={20} aria-hidden="true" />
          <span className="evidence-close-desktop">Close</span>
          <ArrowLeft
            className="evidence-close-mobile"
            size={20}
            aria-hidden="true"
          />
          <span className="evidence-close-mobile">Back to predictions</span>
        </button>
      </header>
      <div
        ref={content}
        className="evidence-drawer-content"
        aria-busy={!current && !failed}
      >
        {current && view ? (
          <>
            <div className="evidence-kicker">
              {current.id} <span> / </span> {current.category}
            </div>
            <h2 id="evidence-heading">{current.claim}</h2>
            <ForecastExcerpt attribution={current.attribution} />
            {current.legacy ? (
              <div className="evidence-legacy">
                <strong>Original intake · not scored</strong>
                <p>{current.legacy.reason}</p>
                {current.legacy.canonicalIds.length > 0 && (
                  <p>
                    Reviewed records:{" "}
                    {current.legacy.canonicalIds.map((id) => (
                      <EvidenceLink key={id} predictionId={id}>
                        {id}
                      </EvidenceLink>
                    ))}
                  </p>
                )}
              </div>
            ) : (
              <>
                <div className="evidence-reading-row">
                  <Badge verdict={view.verdict} />
                  {current.hasInterpretations && (
                    <label className="inline-select">
                      Interpretation
                      <select
                        aria-label="Evidence interpretation"
                        value={selection.reading}
                        onChange={(e) => onReading(e.target.value as Reading)}
                      >
                        {readings.map((r) => (
                          <option key={r} value={r}>
                            {PUBLIC_READINGS[r]}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                </div>
                <dl className="evidence-facts">
                  <div>
                    <dt>Target</dt>
                    <dd>{view.deadline ?? "Undated"}</dd>
                  </div>
                  <div>
                    <dt>At deadline</dt>
                    <dd>{outcomeLabel(view.atDeadline)}</dd>
                  </div>
                  <div>
                    <dt>By review</dt>
                    <dd>{outcomeLabel(view.atReview)}</dd>
                  </div>
                </dl>
                <p className="evidence-snapshot">
                  Reviewed through {current.asOf}
                  {!view.eligible && " · Outside deadline-based scores"}
                </p>
                <section className="evidence-reading">
                  <h3>Why this judgment</h3>
                  <p>
                    {view.rationale ??
                      "No supported judgment has been assigned yet."}
                  </p>
                </section>
                <section className="evidence-criterion">
                  <h3>What counts</h3>
                  <p>
                    {view.criterion ??
                      "Success criteria have not been established."}
                  </p>
                  {view.changedConditions.length > 0 && (
                    <div className="evidence-changes">
                      <strong>Changed conditions</strong>
                      <ul>
                        {view.changedConditions.map((condition) => (
                          <li key={condition}>{condition}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </section>
              </>
            )}
            <section className="evidence-source-section">
              {conditional?.length ? (
                <>
                  <h3>Sources for the conditional outcome</h3>
                  <p>
                    These sources address the imported wording. This outcome
                    does not count toward the score.
                  </p>
                </>
              ) : (
                <h3>Outcome sources</h3>
              )}
              {sources?.length ? (
                <ul className="evidence-source-list">
                  {sources.map((source) => (
                    <li key={source.id}>
                      <External href={source.url}>
                        {source.title.replaceAll("*", "")}
                      </External>
                      {"checkedAsOf" in source ? (
                        <span className="evidence-source-meta">
                          Source checked {source.checkedAsOf}
                        </span>
                      ) : (
                        <>
                          <span className="evidence-source-meta">
                            {source.publishedAt ?? "Date not recorded"} ·{" "}
                            {source.stance.toLowerCase()}
                          </span>
                          <details>
                            <summary>What this source supports</summary>
                            <p>{source.note}</p>
                            <small>Source checked {source.accessedAt}</small>
                          </details>
                        </>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p>No outcome sources are attached to this record.</p>
              )}
            </section>
            <details className="evidence-attribution">
              <summary>The original claim & source</summary>
              <p className="evidence-wording-label">
                {current.wordingKind === "VERIFIED_QUOTE"
                  ? "Verified quotation"
                  : "The headline is an editorial paraphrase."}
              </p>
              {current.forecastYear && (
                <p>Forecast year {current.forecastYear}</p>
              )}
              {current.originalWording !== current.claim && (
                <p className="evidence-original">{current.originalWording}</p>
              )}
              {current.sources.map((source) => (
                <div
                  className="evidence-attribution-source"
                  key={`${source.id}-${source.locator}`}
                >
                  {source.url ? (
                    <External href={source.url}>
                      {source.title.replace(/\*/g, "")}
                    </External>
                  ) : (
                    <strong>{source.title}</strong>
                  )}
                  <p>{source.locator}</p>
                  <small>
                    {source.sourceDate
                      ? `Source published ${source.sourceDate}`
                      : current.legacy && source.publicationYear
                        ? `Attributed year ${source.publicationYear}`
                        : "Publication date unknown"}
                  </small>
                </div>
              ))}
              <p className="evidence-caveat">{current.sourceCaveat}</p>
            </details>
            {current.revisions?.length ? (
              <details className="evidence-attribution">
                <summary>Assessment history</summary>
                {current.revisions.map((entry) => (
                  <div
                    className="evidence-attribution-source"
                    key={entry.version}
                  >
                    <strong>
                      v{entry.version} ·{" "}
                      {entry.verdict === "CORRECT"
                        ? "On time"
                        : entry.verdict === "WRONG"
                          ? "Missed"
                          : entry.verdict.replaceAll("_", " ").toLowerCase()}
                    </strong>
                    <p>{entry.reason}</p>
                  </div>
                ))}
              </details>
            ) : null}
          </>
        ) : (
          <div className="evidence-load-state">
            <h2 id="evidence-heading">
              {failed ? "Evidence couldn’t load" : "Loading evidence…"}
            </h2>
            {failed && (
              <>
                <p>
                  {!hasFullRecord
                    ? "You can try loading this summary again."
                    : "You can retry or open the full record."}
                </p>
                <button
                  className="button"
                  onClick={() => setAttempt((value) => value + 1)}
                >
                  Try again
                </button>
              </>
            )}
          </div>
        )}
      </div>
      <footer className="evidence-drawer-footer">
        <button type="button" onClick={copyLink}>
          {copyStatus === "Link copied" ? (
            <Check size={15} />
          ) : (
            <Copy size={15} />
          )}{" "}
          Copy record link
        </button>
        {isLegacyId(selection.id) ? (
          <a
            href={sitePath(
              `/predictions/?view=intake&q=${encodeURIComponent(selection.id)}`,
            )}
          >
            Open in original intake <ArrowUpRight size={15} />
          </a>
        ) : hasFullRecord ? (
          <a href={fullUrl} target="_blank" rel="noopener noreferrer">
            Full record & history <ArrowUpRight size={15} />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        ) : null}
        <span
          role="status"
          className={
            copyStatus && copyStatus !== "Link copied"
              ? "evidence-copy-error"
              : "sr-only"
          }
        >
          {copyStatus}
        </span>
      </footer>
    </dialog>
  );
}
