import { describe, expect, it } from "vitest";
import {
  allRecords,
  AS_OF,
  originalIntake,
  evidenceSources,
} from "../src/lib/data";
import { evidenceSummary } from "../src/lib/evidence-summary";
import { READINGS } from "../src/lib/evidence-model";
import { selectReading } from "../src/lib/interpretations";
import { eligibleRecords, verdict } from "../src/lib/scoring";

describe("evidence panel summaries", () => {
  it("resolves every conditional citation without assigning it to a scored reading", () => {
    const cited = originalIntake.filter(
      (p) => p.reconciliation?.conditional_outcome?.evidence_source_ids?.length,
    );
    expect(cited).toHaveLength(46);
    for (const p of originalIntake) {
      const summary = evidenceSummary(p, AS_OF);
      const ids =
        p.reconciliation!.conditional_outcome?.evidence_source_ids ?? [];
      expect(summary.legacy?.conditionalSources ?? []).toEqual(
        ids.map((id) => {
          const source = evidenceSources.find((s) => s.id === id)!;
          return {
            id,
            title: source.title,
            url: source.url,
            checkedAsOf: source.checked_as_of,
          };
        }),
      );
      expect(summary.views.reference.evidence).toEqual([]);
      expect(summary.views.reference.eligible).toBe(false);
    }
  });
  it("retains all judgments, criteria, evidence, and source URLs without changing the records", () => {
    const original = JSON.stringify(allRecords);
    for (const p of allRecords) {
      const summary = evidenceSummary(p, AS_OF);
      expect(summary.sources).toEqual(p.sources);
      for (const reading of READINGS) {
        const selected = selectReading(p, reading);
        const view = summary.views[reading];
        expect(view.verdict).toBe(verdict(selected, AS_OF));
        expect(view.criterion).toBe(selected.successCriteria);
        expect(view.rationale).toBe(selected.assessment.rationale);
        expect(view.deadline).toBe(selected.deadline.year);
        expect(view.eligible).toBe(
          eligibleRecords([selected], AS_OF).length > 0,
        );
        const assigned = new Set(
          Object.values(p.release?.interpretations ?? {}).flatMap(
            (v) => v.evidence_source_ids,
          ),
        );
        const allowed =
          p.release?.interpretations?.[reading].evidence_source_ids ?? [];
        expect(view.evidence).toEqual(
          p.evidence.filter(
            (item) =>
              !item.sourceId ||
              !assigned.has(item.sourceId) ||
              allowed.includes(item.sourceId),
          ),
        );
        for (const id of p.release?.interpretations?.[reading]
          .evidence_source_ids ?? []) {
          expect(view.evidence.some((source) => source.sourceId === id)).toBe(
            true,
          );
        }
      }
    }
    expect(JSON.stringify(allRecords)).toBe(original);
  });
  it("distinguishes forecast timing from citation dates without inventing days", () => {
    const summary = (id: string) =>
      evidenceSummary(
        allRecords.find((p) => p.id === id)!,
        AS_OF,
      );
    expect(summary("K009").forecastYear).toBe(1999);
    expect(
      summary("K009").sources.find((s) => s.id === "P01")?.sourceDate,
    ).toBe("2010-10");
    expect(
      summary("K033").views.reference.evidence.find((s) => s.sourceId === "O20")
        ?.publishedAt,
    ).toBe("2013-06");
    expect(summary("K065").attribution?.excerpt).toContain(
      "a medium of choice",
    );
    expect(summary("AUD-001").attribution).toBeUndefined();
  });
  it("includes the payment counts and distinguishes reading-specific evidence from shared supplements", () => {
    function ids(id: string, mode: (typeof READINGS)[number]) {
      const record = allRecords.find((p) => p.id === id)!;
      return evidenceSummary(record, AS_OF).views[mode].evidence.map(
        (item) => item.sourceId,
      );
    }
    for (const mode of READINGS) {
      expect(ids("K059", mode)).toEqual(expect.arrayContaining(["E22", "E23"]));
      expect(ids("K046", mode)).toContain("SUP001");
    }
    expect(ids("K048", "reference")).toContain("N71");
    expect(ids("K048", "broader")).not.toContain("N71");
  });
  it("keeps K036 unified as partial across readings and original intake exclusions visible", () => {
    const brain = evidenceSummary(
      allRecords.find((p) => p.id === "K036")!,
      AS_OF,
    );
    expect(brain.asOf).toBe("2027-01-02");
    expect(
      evidenceSummary(
        allRecords.find((p) => p.id === "K001")!,
        AS_OF,
      ).asOf,
    ).toBe("2026-10-15");
    for (const mode of READINGS) {
      expect(brain.views[mode].evidence.map((e) => e.sourceId)).toEqual([
        "N15",
        "N16",
        "N48",
        "E27",
        "E28",
      ]);
      expect(brain.views[mode]).toMatchObject({
        deadline: 2026,
        eligible: true,
        verdict: "PARTIAL",
        atDeadline: "PARTLY_FULFILLED",
        atReview: "PARTLY_FULFILLED",
      });
    }
    const intake = evidenceSummary(
      allRecords.find((p) => p.id === "AUD-001")!,
      AS_OF,
    );
    expect(intake.legacy).not.toBeNull();
    expect(intake.views.reference.eligible).toBe(false);
  });
});
