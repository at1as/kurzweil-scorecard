"use client";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Reading } from "@/lib/evidence-model";
import {
  OUTCOME_LABELS,
  OUTCOME_MARKS,
  OUTCOME_ORDER,
  TIMING_LABELS,
  type Timing,
  type ScoredOutcome,
} from "@/lib/publication";
import { scorecardUrl } from "@/lib/filters";
import type { SnapshotCounts } from "@/lib/ledger-data";
import { StoryControls } from "./story-controls";
import { useStoryComparison } from "./story-comparison-context";

const TIER_DESCRIPTIONS: Record<Reading, string> = {
  strict: "Literal requires the specified technology, form and level of use.",
  reference:
    "Balanced allows differences in how a technology works while preserving the scale of the claim.",
  broader:
    "Charitable credits reasonable functional substitutes, including less exact matches.",
};

const OUTCOME_NOTES: Record<
  ScoredOutcome,
  { description: string; id: string; example: string }
> = {
  CORRECT: {
    description: "Arrived by the deadline.",
    id: "K002",
    example: "Thinner laptops",
  },
  LATE: {
    description: "Came true, behind schedule.",
    id: "K033",
    example: "Brain-scale supercomputing",
  },
  PARTIAL: {
    description: "Some conditions met.",
    id: "K058",
    example: "Teachers as mentors",
  },
  MISSED: {
    description: "Unfulfilled at review.",
    id: "K027",
    example: "Life expectancy over 100",
  },
};

export function StorySnapshot({
  summaries,
  upcomingCount,
  upcomingRange,
  undatedCount,
}: {
  summaries: Record<Reading, SnapshotCounts>;
  upcomingCount: number;
  upcomingRange: string;
  undatedCount: number;
}) {
  const { reading, timing, alternate, rows } = useStoryComparison();
  const active = summaries[reading];
  const rate = (mode: Timing) =>
    `${Math.round((active[mode] / active.due) * 100)}% ${TIMING_LABELS[mode].toLowerCase()}`;

  return (
    <section
      id="state"
      className="story-snapshot"
      aria-labelledby="snapshot-title"
    >
      <div className="snapshot-header">
        <div className="snapshot-title">
          <div>
            <h2 id="snapshot-title">How the predictions turned out</h2>
            <p className="snapshot-subline" aria-live="polite">
              <strong>{rate(timing)}</strong>{" "}
              <span>
                ({active[timing]}/{active.due})
              </span>
              <span className="snapshot-separator"> · </span>
              <span>
                {rate(alternate)} ({active[alternate]}/{active.due})
              </span>
            </p>
          </div>
          <StoryControls readingLabel="Interpretation reading" />
        </div>
        <p className="snapshot-tier-note">{TIER_DESCRIPTIONS[reading]}</p>
      </div>
      <div className="outcome-summary">
        {OUTCOME_ORDER.map((v) => {
          const count = active.counts[v];
          const note = OUTCOME_NOTES[v];
          const matches = rows.some((row) =>
            row.records.some((p) => p.id === note.id && p.verdict === v),
          );
          const share = Math.round((count / active.due) * 100);
          return (
            <Link
              prefetch={false}
              key={v}
              className={`summary-outcome summary-${v.toLowerCase()}`}
              href={scorecardUrl({ cohort: "eligible", verdict: v, reading })}
            >
              <div className="summary-count">
                <strong>{count}</strong>
                <span className="summary-share">
                  {share}% <i aria-hidden="true">{OUTCOME_MARKS[v]}</i>
                </span>
              </div>
              <h3>
                {OUTCOME_LABELS[v]}
                <ArrowUpRight size={17} aria-hidden="true" />
              </h3>
              <p>{OUTCOME_NOTES[v].description}</p>
              {matches && (
                <small data-example={note.id}>e.g. {note.example}</small>
              )}
            </Link>
          );
        })}
      </div>
      <p className="scope-caption">
        {upcomingCount} upcoming predictions ({upcomingRange}) and{" "}
        {undatedCount} undated claims sit outside these counts.{" "}
        <Link prefetch={false} href="/methodology/">
          How we score them →
        </Link>
      </p>
    </section>
  );
}
