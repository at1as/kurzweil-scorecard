"use client";
import { useStoryComparison } from "./story-comparison-context";
import { CategoryChart } from "./category-chart";
import { StoryControls } from "./story-controls";

export function CategoryExplorer() {
  const { reading, timing, alternate, rows } = useStoryComparison();
  const due = rows.reduce((sum, row) => sum + row.due, 0);
  return (
    <section className="domain-explorer" aria-label="Outcomes by field">
      <div className="domain-controls">
        <p>
          <strong>
            {due} {due === 1 ? "prediction" : "predictions"}
          </strong>{" "}
          with deadlines passed
        </p>
        <StoryControls />
      </div>
      <CategoryChart
        rows={rows}
        reading={reading}
        timing={timing}
        alternate={alternate}
      />
    </section>
  );
}
