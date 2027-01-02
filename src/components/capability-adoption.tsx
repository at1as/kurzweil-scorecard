"use client";
import Link from "next/link";
import { TimingSegmented } from "./story-controls";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { READINGS, type Reading } from "@/lib/evidence-model";
import { PUBLIC_READINGS, TIMING_LABELS, type Timing } from "@/lib/publication";
import { scorecardUrl } from "@/lib/filters";
import type {
  CapabilitySplitViews,
  SnapshotCounts,
  TypeSplit,
} from "@/lib/ledger-data";
import { useStoryComparison } from "./story-comparison-context";
import { Eyebrow } from "./ui";

function Result({
  reading,
  type,
  results,
  timing,
}: {
  reading: Reading;
  type: "CAPABILITY" | "ADOPTION";
  results: TypeSplit;
  timing: Timing;
}) {
  const count = results[timing];
  const pct = Math.round((100 * count) / results.due);
  const label = type === "CAPABILITY" ? "capability" : "adoption";
  return (
    <td>
      <Link
        className={`comparison-cell is-${label}`}
        prefetch={false}
        href={scorecardUrl({
          reading,
          type,
          cohort: "eligible",
          ...(timing === "realized"
            ? { view: "fulfilled" }
            : { verdict: "CORRECT" }),
        })}
        aria-label={`${PUBLIC_READINGS[reading]} ${label}, ${count} of ${results.due} ${TIMING_LABELS[timing].toLowerCase()}, ${pct}%. Browse these forecasts.`}
      >
        <span className="comparison-rate">
          <strong>{pct}%</strong>{" "}
          <span>
            {count}/{results.due}
          </span>
        </span>
        <span className="comparison-track" aria-hidden="true">
          <span style={{ width: `${pct}%` }} />
        </span>
      </Link>
    </td>
  );
}

export function CapabilityAdoption({
  splits,
  summaries,
  collected,
  asOfLabel,
}: {
  splits: CapabilitySplitViews;
  summaries: Record<Reading, SnapshotCounts>;
  collected: number;
  asOfLabel: string;
}) {
  const { reading, update, timing } = useStoryComparison();
  const active = summaries[reading];
  const other = splits[reading].otherDue;
  const underHalf = READINGS.every(
    (mode) => summaries[mode].onTime * 2 < summaries[mode].due,
  );
  return (
    <section className="story-hero">
      <div className="story-lead">
        <Eyebrow>THE KURZWEIL SCORECARD · {asOfLabel}</Eyebrow>
        <h1>
          Was Ray Kurzweil <em>wrong?</em>
        </h1>
        <p className="story-deck" aria-live="polite">
          Of the {collected} forecasts in this collection, {active.due} were due
          by the latest update. Under the {PUBLIC_READINGS[reading]} reading,{" "}
          {timing === "onTime" ? (
            <>
              <strong>{active.onTime} came true on time</strong> and{" "}
              {active.counts.LATE} more came true later.
            </>
          ) : (
            <>
              <strong>{active.realized} came true</strong>, including{" "}
              {active.onTime} on time and {active.counts.LATE} late.
            </>
          )}
        </p>
        <p className="story-thesis">
          {underHalf &&
            "In all three readings, fewer than half met their deadlines. "}
          Kurzweil was better at predicting what technology could do than how
          widely people would use it.
        </p>
        <div className="story-links">
          <a className="text-link" href="#by-field">
            Compare fields <ArrowRight size={15} />
          </a>
          <Link
            prefetch={false}
            className="text-link"
            href={scorecardUrl({ reading })}
          >
            Browse all {collected} predictions <ArrowUpRight size={15} />
          </Link>
        </div>
      </div>
      <section id="capability-vs-adoption" aria-labelledby="comparison-heading">
        <div className="comparison-heading">
          <h2 id="comparison-heading">What came true?</h2>
          <TimingSegmented />
        </div>
        <table className="comparison-table">
          <caption className="sr-only">
            Share of due capability and adoption forecasts that came true{" "}
            {TIMING_LABELS[timing].toLowerCase()}
          </caption>
          <thead>
            <tr>
              <th scope="col">Reading</th>
              <th scope="col">Capability</th>
              <th scope="col">Adoption</th>
            </tr>
          </thead>
          <tbody>
            {READINGS.map((mode) => (
              <tr
                key={mode}
                data-reading={mode}
                className={mode === reading ? "is-current" : undefined}
              >
                <th scope="row">
                  <button
                    type="button"
                    aria-pressed={mode === reading}
                    aria-label={`Use ${PUBLIC_READINGS[mode]} reading`}
                    onClick={() => update(mode)}
                  >
                    {PUBLIC_READINGS[mode]}
                  </button>
                </th>
                <Result
                  reading={mode}
                  type="CAPABILITY"
                  results={splits[mode].capability}
                  timing={timing}
                />
                <Result
                  reading={mode}
                  type="ADOPTION"
                  results={splits[mode].adoption}
                  timing={timing}
                />
              </tr>
            ))}
          </tbody>
        </table>
        <p className="comparison-footnote">
          Reading and timing also update the results below. Select a percentage
          to see the forecasts. The other {other} due forecasts cover topics
          such as cost and life expectancy.
        </p>
      </section>
    </section>
  );
}
