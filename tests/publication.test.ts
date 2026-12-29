import metrics from "../public/data/metrics.json";
import { defaultFilters, filterRecords } from "../src/lib/filters";
import { describe, it, expect } from "vitest";
import { AS_OF, predictions, categories } from "../src/lib/data";
import {
  categoryResults,
  targetYearResults,
  OUTCOME_ORDER,
} from "../src/lib/publication";
import { commonCohort, selectReading } from "../src/lib/interpretations";
import { eligibleRecords, summarize } from "../src/lib/scoring";
import { READINGS } from "../src/lib/evidence-model";
const names = categories.map((c) => c.name);
describe("publication charts", () => {
  it("every square represents exactly one eligible forecast in every reading", () => {
    const before = JSON.stringify(predictions);
    for (const reading of READINGS)
      for (const common of [false, true]) {
        const rows = categoryResults(
          predictions,
          names,
          AS_OF,
          reading,
          common,
        );
        const source = (common ? commonCohort(predictions) : predictions).map(
          (p) => selectReading(p, reading),
        );
        const expected = eligibleRecords(source, AS_OF)
          .map((p) => p.id)
          .sort();
        const actual = rows.flatMap((r) => r.records.map((p) => p.id));
        expect(actual.sort()).toEqual(expected);
        expect(new Set(actual).size).toBe(actual.length);
        expect(rows.reduce((s, r) => s + r.realized, 0)).toBe(
          summarize(source, AS_OF).realized,
        );
        const allVisible = rows.flatMap((row) => [
          ...row.records,
          ...row.otherRecords,
        ]);
        expect(new Set(allVisible.map((p) => p.id)).size).toBe(
          predictions.length,
        );
        expect(allVisible).toHaveLength(predictions.length);
        for (const row of rows) {
          expect(row.records).toHaveLength(row.due);
          expect(
            row.records.filter((p) => p.verdict === "CORRECT"),
          ).toHaveLength(row.onTime);
          expect(
            row.records.filter((p) => ["CORRECT", "LATE"].includes(p.verdict)),
          ).toHaveLength(row.realized);
          expect(
            row.records.every((p) =>
              OUTCOME_ORDER.includes(
                p.verdict as (typeof OUTCOME_ORDER)[number],
              ),
            ),
          ).toBe(true);
        }
      }
    expect(JSON.stringify(predictions)).toBe(before);
  });
  it("orders the computing forecasts by target year within each judgment", () => {
    const row = categoryResults(predictions, names, AS_OF).find(
      (r) => r.name === "Computing hardware",
    )!;
    expect(
      row.records
        .filter((p) => p.verdict === "CORRECT")
        .map((p) => [p.id, p.target]),
    ).toEqual([
      ["K002", "2009"],
      ["K052", "2009"],
      ["K050", "2019"],
    ]);
    for (const reading of READINGS) {
      for (const category of categoryResults(
        predictions,
        names,
        AS_OF,
        reading,
      )) {
        for (const outcome of OUTCOME_ORDER) {
          const years = category.records
            .filter((p) => p.verdict === outcome)
            .map((p) => Number(p.target));
          expect(years).toEqual([...years].sort((a, b) => a - b));
        }
      }
    }
  });
  it("keeps small, future-only and empty fields visible without a false zero score", () => {
    const rows = categoryResults(predictions, names, AS_OF);
    expect(rows).toHaveLength(13);
    expect(
      rows.find((r) => r.name === "Manufacturing & materials"),
    ).toMatchObject({ total: 0, due: 0, records: [] });
    expect(rows.find((r) => r.name === "Energy & environment")).toMatchObject({
      total: 2,
      due: 0,
      records: [],
    });
    expect(rows.find((r) => r.name === "Longevity")).toMatchObject({
      total: 3,
      due: 1,
      realized: 0,
    });
  });
  it("distinguishes timely and eventual success in the two headline groups", () => {
    for (const [reading, capability, adoption] of [
      ["strict", [3, 7], [3, 3]],
      ["reference", [11, 16], [4, 9]],
      ["broader", [14, 19], [9, 21]],
    ] as const) {
      const rows = predictions.map((r) => selectReading(r, reading));
      for (const [type, n, [onTime, realized]] of [
        ["CAPABILITY", 22, capability],
        ["ADOPTION", 34, adoption],
      ] as const) {
        const totals = summarize(
          rows.filter((p) => p.claimType === type),
          AS_OF,
        );
        expect(totals).toMatchObject({
          eligible: n,
          onTime,
          realized,
        });
        expect(metrics.byClaimType[reading][type]).toEqual(totals);
        const filters = {
          ...defaultFilters,
          reading,
          type,
          cohort: "eligible",
        };
        const onTimeRows = filterRecords(
          predictions,
          { ...filters, verdict: "CORRECT" },
          AS_OF,
        );
        const realizedRows = filterRecords(
          predictions,
          { ...filters, view: "fulfilled" },
          AS_OF,
        );
        expect(onTimeRows.map((p) => p.id)).toEqual(totals.onTimeIds);
        expect(realizedRows.map((p) => p.id)).toEqual(totals.realizedIds);
      }
    }
  });
  it("the published contrasts reconcile to their actual records", () => {
    const rows = categoryResults(predictions, names, AS_OF);
    for (const [name, due, onTime, realized] of [
      ["Computing hardware", 15, 3, 9],
      ["Biology & medicine", 5, 1, 1],
      ["Networks & communications", 4, 2, 3],
      ["Robotics & transportation", 5, 1, 1],
    ] as const)
      expect(rows.find((r) => r.name === name)).toMatchObject({
        due,
        onTime,
        realized,
      });
  });
});

describe("target-year comparison", () => {
  it("regroups exactly the eligible records in every reading and cohort", () => {
    for (const reading of READINGS)
      for (const common of [false, true]) {
        const years = targetYearResults(
          categoryResults(predictions, names, AS_OF, reading, common),
        );
        const expected = eligibleRecords(
          (common ? commonCohort(predictions) : predictions).map((p) =>
            selectReading(p, reading),
          ),
          AS_OF,
        );
        const actual = years.flatMap((year) => year.records);
        expect(actual.map((p) => p.id).sort()).toEqual(
          expected.map((p) => p.id).sort(),
        );
        expect(new Set(actual.map((p) => p.id)).size).toBe(actual.length);
        expect(years.map((g) => g.year)).toEqual(
          [...years.map((g) => g.year)].sort((a, b) => a - b),
        );
        for (const year of years) {
          expect(
            Object.values(year.counts).reduce((sum, n) => sum + n, 0),
          ).toBe(year.records.length);
          expect(
            year.records.every((p) => Number(p.target) === year.year),
          ).toBe(true);
        }
        expect(years.some((g) => g.year === 2025)).toBe(false);
        expect(
          years.some((g) => g.records.some((p) => p.outsideComparison)),
        ).toBe(false);
      }
  });
  it("preserves the large target-year groups and the distinction between late and missed", () => {
    const years = targetYearResults(categoryResults(predictions, names, AS_OF));
    expect(years.find((g) => g.year === 2009)?.counts).toEqual({
      CORRECT: 13,
      LATE: 9,
      PARTIAL: 11,
      MISSED: 5,
    });
    expect(years.find((g) => g.year === 2019)?.counts).toEqual({
      CORRECT: 3,
      LATE: 0,
      PARTIAL: 9,
      MISSED: 10,
    });
    expect(years.map((g) => [g.year, g.records.length])).toEqual([
      [1998, 1],
      [2009, 38],
      [2010, 3],
      [2019, 22],
    ]);
    expect(targetYearResults([])).toEqual([]);
  });
});
