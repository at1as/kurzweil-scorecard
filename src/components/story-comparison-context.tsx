"use client";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { READINGS, type Reading } from "@/lib/evidence-model";
import type { CategoryResult, Timing } from "@/lib/publication";

type Comparison = {
  reading: Reading;
  timing: Timing;
  alternate: Timing;
  rows: CategoryResult[];
  updateTiming: (timing: Timing) => void;
  update: (reading: Reading) => void;
};
const ComparisonContext = createContext<Comparison | null>(null);

export function StoryComparisonProvider({
  views,
  children,
}: {
  views: Record<Reading, CategoryResult[]>;
  children: ReactNode;
}) {
  const [reading, setReading] = useState<Reading>("reference");
  const [timing, setTiming] = useState<Timing>("onTime");
  useEffect(() => {
    function readUrl() {
      const url = new URL(window.location.href);
      const params = url.searchParams;
      const value = params.get("reading");
      setReading(
        READINGS.includes(value as Reading) ? (value as Reading) : "reference",
      );
      const withLate = params.get("timing") === "realized";
      setTiming(withLate ? "realized" : "onTime");
      // Drop obsolete cohort links and keep the default timing implicit.
      if (params.has("cohort") || (params.has("timing") && !withLate)) {
        if (!withLate) params.delete("timing");
        params.delete("cohort");
        window.history.replaceState(window.history.state, "", url);
      }
    }
    readUrl();
    window.addEventListener("popstate", readUrl);
    return () => window.removeEventListener("popstate", readUrl);
  }, []);
  function apply(nextReading: Reading, nextTiming: Timing) {
    setReading(nextReading);
    setTiming(nextTiming);
    const url = new URL(window.location.href);
    if (nextReading === "reference") url.searchParams.delete("reading");
    else url.searchParams.set("reading", nextReading);
    if (nextTiming === "realized") url.searchParams.set("timing", nextTiming);
    else url.searchParams.delete("timing");
    url.searchParams.delete("cohort");
    window.history.replaceState(window.history.state, "", url);
  }
  return (
    <ComparisonContext.Provider
      value={{
        reading,
        timing,
        alternate: timing === "onTime" ? "realized" : "onTime",
        update: (next) => apply(next, timing),
        updateTiming: (next) => apply(reading, next),
        rows: views[reading],
      }}
    >
      {children}
    </ComparisonContext.Provider>
  );
}
export function useStoryComparison() {
  const comparison = useContext(ComparisonContext);
  if (!comparison)
    throw Error("Story comparisons need StoryComparisonProvider");
  return comparison;
}
