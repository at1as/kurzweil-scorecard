"use client";
import { TIMING_LABELS } from "@/lib/publication";
import { ReadingSegmented } from "./reading-segmented";
import { useStoryComparison } from "./story-comparison-context";

export function TimingSegmented() {
  const { timing, updateTiming } = useStoryComparison();
  return (
    <div
      className="segmented timing-segmented"
      role="group"
      aria-label="Timing"
    >
      {(["onTime", "realized"] as const).map((mode) => (
        <button
          key={mode}
          type="button"
          aria-pressed={mode === timing}
          onClick={() => updateTiming(mode)}
        >
          {TIMING_LABELS[mode]}
        </button>
      ))}
    </div>
  );
}

export function StoryControls({ readingLabel }: { readingLabel?: string }) {
  const { reading, update } = useStoryComparison();
  return (
    <div className="story-controls">
      <ReadingSegmented
        value={reading}
        onChange={update}
        ariaLabel={readingLabel}
      />
      <div className="snapshot-tier-bar">
        <span className="snapshot-tier-label">Timing</span>
        <TimingSegmented />
      </div>
    </div>
  );
}
