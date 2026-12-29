import { describe, it, expect } from "vitest";
import { parse } from "csv-parse/sync";
import {
  defaultFilters,
  exportCsv,
  filterRecords,
  futureCandidate,
  parseFilters,
  serializeFilters,
  targetDecade,
  publicationDecade,
  sortValue,
} from "../src/lib/filters";
import { fixture, intake, AS_OF } from "./fixtures";
import {
  predictions,
  originalIntake,
  AS_OF as dataCutoff,
} from "../src/lib/data";
import { toLedgerRecord } from "../src/lib/ledger-data";
import { READINGS } from "../src/lib/evidence-model";
describe("search, filters and shareable state", () => {
  it("filters and sorts the intake by conditional outcomes without scoring it", () => {
    const leads = originalIntake.map(toLedgerRecord);
    const matches = (verdict: string) =>
      filterRecords(
        leads,
        { ...defaultFilters, view: "intake", verdict },
        dataCutoff,
      );
    const late = matches("LATE");
    expect(late).toHaveLength(11);
    expect(late.map((p) => p.id)).toContain("AUD-006");
    for (const [outcome, count] of [
      ["CORRECT", 4],
      ["PARTIAL", 14],
      ["MISSED", 5],
      ["PENDING", 12],
      ["LINKED", 42],
    ] as const) {
      const subset = matches(outcome);
      expect(subset).toHaveLength(count);
      for (const p of subset)
        expect(sortValue(p, "verdict", dataCutoff)).toBe(outcome);
    }
    expect(matches("UNREVIEWED")).toHaveLength(88);
    const csv = parse(exportCsv(late, dataCutoff), { columns: true });
    expect(csv).toHaveLength(11);
    for (const row of csv) expect(row).toMatchObject({ Verdict: "UNREVIEWED" });
  });
  it("combines filters instead of treating them as alternatives", () => {
    const a = fixture("A"),
      b = fixture("B");
    a.importedClaim = "Computers play chess";
    b.category = "Longevity";
    b.importedClaim = "Computers play chess";
    const f = {
      ...defaultFilters,
      q: "computers chess",
      category: "AI & software",
      target: "2000s",
      verification: "VERIFIED",
      verdict: "CORRECT",
    };
    expect(filterRecords([a, b], f, AS_OF).map((p) => p.id)).toEqual(["A"]);
  });
  it("matches multiple search words, tags and sources", () => {
    const a = fixture();
    expect(
      filterRecords(
        [a],
        {
          ...defaultFilters,
          q: "synthetic reasoning",
          tag: "Reasoning",
          source: "Synthetic test source",
        },
        AS_OF,
      ),
    ).toHaveLength(1);
  });
  it("round-trips every supported filter including pagination", () => {
    const f = {
      ...defaultFilters,
      q: "AI & future",
      category: "AI & software",
      tag: "AI/Games",
      source: "Book (1999)",
      publication: "1990s",
      target: "2000s",
      verification: "VERIFIED",
      verdict: "CORRECT",
      type: "CAPABILITY",
      horizon: "10–19 years",
      cohort: "eligible",
      view: "verified" as const,
      sort: "target" as const,
      order: "desc" as const,
      page: 4,
      size: 30,
    };
    expect(parseFilters(new URLSearchParams(serializeFilters(f)))).toEqual(f);
  });
  it("sanitizes malformed page size, sort, and view values", () => {
    const f = parseFilters(
      new URLSearchParams(
        "page=-8&size=9999&view=nope&sort=arbitrary&order=nope",
      ),
    );
    expect(f).toEqual(defaultFilters);
  });
  it("keeps unconfirmed publication years out of verified decade analytics", () => {
    const p = fixture();
    p.sources[0].publicationYearVerified = false;
    expect(publicationDecade(p)).toBe("Unresolved");
    expect(publicationDecade(intake())).toBe("1990s");
  });
  it("keeps future candidates unreviewed instead of manufacturing pending verdicts", () => {
    const p = intake();
    p.deadline.originalText = "early 2030s";
    expect(futureCandidate(p, AS_OF)).toBe(true);
    expect(
      filterRecords([p], { ...defaultFilters, view: "future" }, AS_OF),
    ).toHaveLength(1);
    expect(
      filterRecords([p], { ...defaultFilters, verdict: "PENDING" }, AS_OF),
    ).toHaveLength(0);
  });
  it("does not give multi-decade targets a false single date", () => {
    const p = intake();
    p.deadline.originalText = "2009, 2019, 2029";
    expect(targetDecade(p)).toBe("Unresolved");
    p.deadline.originalText = "mid-2020s";
    expect(targetDecade(p)).toBe("2020s");
    expect(p.deadline.year).toBeNull();
  });
  it("drills to exactly the eligible population", () => {
    expect(
      filterRecords(
        [fixture(), intake()],
        { ...defaultFilters, cohort: "eligible" },
        AS_OF,
      ).map((p) => p.id),
    ).toEqual(["TEST-1"]);
  });
  it("preserves actual numeric values for sorting, with missing values undefined", () => {
    const a = fixture();
    expect(sortValue(a, "target", AS_OF)).toBe(2009);
    expect(sortValue(a, "drift", AS_OF)).toBe(0);
    expect(sortValue(intake(), "actual", AS_OF)).toBeUndefined();
  });
});
describe("filtered CSV export", () => {
  it("escapes quotes, commas and newlines and includes provenance", () => {
    const p = intake();
    p.importedClaim = 'A "quoted", multiline\nclaim';
    const result = parse(exportCsv([p], AS_OF), { columns: true }) as Record<
      string,
      string
    >[];
    expect(result).toHaveLength(1);
    expect(result[0]["Prediction (editorial/imported)"]).toBe(p.importedClaim);
    expect(result[0]["Snapshot date"]).toBe(AS_OF);
    expect(result[0]["Verdict"]).toBe("UNREVIEWED");
  });
  it("neutralizes spreadsheet formula injection in imported text", () => {
    const p = intake();
    p.importedClaim = '=HYPERLINK("https://example.org")';
    const result = parse(exportCsv([p], AS_OF), { columns: true }) as Record<
      string,
      string
    >[];
    expect(result[0]["Prediction (editorial/imported)"]).toMatch(/^'/);
  });
  it("keeps exact events, documented bounds and qualifiers aligned with the reading", () => {
    for (const reading of READINGS) {
      const records = filterRecords(
        predictions.map(toLedgerRecord),
        { ...defaultFilters, reading },
        dataCutoff,
      );
      const rows = parse(exportCsv(records, dataCutoff), {
        columns: true,
      }) as Record<string, string>[];
      const row = (id: string) => rows.find((r) => r.ID === id)!;
      const charitable = reading === "broader";
      const event = records.find((r) => r.id === "K033")!;
      expect(sortValue(event, "actual", dataCutoff)).toBe(
        charitable ? 2012 : 2013,
      );
      expect(row("K033")).toMatchObject({
        "Actual year": charitable ? "2012" : "2013",
        "Drift years": charitable ? "3" : "4",
        "Timing label": charitable ? "2012; +3 years" : "2013; +4 years",
        "Documented by year (not first year)": "",
        "Verdict qualifier": "",
      });
      expect(row("K005")["Actual year"]).toBe("");
      expect(row("K005")["Documented by year (not first year)"]).toBe(
        charitable ? "2009" : "",
      );
      if (charitable)
        expect(row("K005")["Timing label"]).toBe("Documented by 2009");
      expect(row("K036")["Verdict qualifier"]).toBe("");
      expect(row("K039")["Verdict qualifier"]).toBe("UNDATED");
      expect(row("K001")["Verdict qualifier"]).toBe("");
    }
  });
  it("toLedgerRecord preserves filtering, sorting, and CSV export while shrinking payload", () => {
    const rawAll = [...predictions, ...originalIntake];
    const slimAll = rawAll.map(toLedgerRecord);
    const rawSize = Buffer.byteLength(JSON.stringify(rawAll), "utf8");
    const slimSize = Buffer.byteLength(JSON.stringify(slimAll), "utf8");
    expect(slimSize).toBeLessThan(rawSize * 0.25);
    for (const reading of READINGS) {
      for (const view of ["all", "intake", "future", "misses"] as const) {
        for (const cohort of ["", "eligible", "drift"] as const) {
          const filters = { ...defaultFilters, reading, view, cohort };
          const rawFiltered = filterRecords(rawAll, filters, dataCutoff);
          const slimFiltered = filterRecords(slimAll, filters, dataCutoff);
          if (view === "all") expect(rawFiltered.length).toBeGreaterThan(0);
          expect(slimFiltered.map((p) => p.id)).toEqual(
            rawFiltered.map((p) => p.id),
          );
          expect(exportCsv(slimFiltered, dataCutoff)).toBe(
            exportCsv(rawFiltered, dataCutoff),
          );
        }
      }
    }
  });
});
