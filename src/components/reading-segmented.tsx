"use client";
import { READINGS, type Reading } from "@/lib/evidence-model";
import { PUBLIC_READINGS } from "@/lib/publication";

export function ReadingSegmented({
  value,
  onChange,
  ariaLabel = "Interpretation",
}: {
  value: Reading;
  onChange: (reading: Reading) => void;
  ariaLabel?: string;
}) {
  return (
    <div className="snapshot-tier-bar">
      <span className="snapshot-tier-label">Reading</span>
      <div
        className="segmented tier-segmented"
        role="group"
        aria-label={ariaLabel}
      >
        {READINGS.map((mode) => (
          <button
            key={mode}
            type="button"
            aria-pressed={value === mode}
            onClick={() => onChange(mode)}
          >
            {PUBLIC_READINGS[mode]}
          </button>
        ))}
      </div>
    </div>
  );
}
