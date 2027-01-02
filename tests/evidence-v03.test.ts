import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { createHash } from "node:crypto";
import { parse } from "csv-parse/sync";
import {
  predictions,
  originalIntake,
  allRecords,
  categories,
  evidenceSources,
  AS_OF,
  release,
  researchSupplement,
} from "../src/lib/data";
import {
  summarize,
  eligibleRecords,
  verdict,
  driftYears,
} from "../src/lib/scoring";
import { READINGS } from "../src/lib/evidence-model";
import {
  selectReading,
  commonCohort,
  deadlineOutcome,
  reviewOutcome,
} from "../src/lib/interpretations";
import {
  filterRecords,
  defaultFilters,
  exportCsv,
  parseFilters,
  serializeFilters,
} from "../src/lib/filters";
import { validateDataset } from "../src/lib/validation";
import raw from "../kurzweil_verification_v0_6_package/predictions.canonical.v0.6.json";
import previous from "../kurzweil_verification_v0_5_package/predictions.canonical.v0.5.json";
import oldRegistry from "../kurzweil_verification_v0_5_package/sources.v0.5.json";
import registry from "../kurzweil_verification_v0_6_package/sources.v0.6.json";
import prior from "../kurzweil_verification_v0_2/predictions.canonical.v0.2.json";
import metrics from "../kurzweil_verification_v0_6_package/metrics.v0.6.json";
import manifestV03 from "../kurzweil_verification_v0_3_package/MANIFEST.json";
import manifestV04 from "../kurzweil_verification_v0_4_package/MANIFEST.json";
import manifestV05 from "../kurzweil_verification_v0_5_package/MANIFEST.json";
import manifestV06 from "../kurzweil_verification_v0_6_package/MANIFEST.json";
import attribution from "../public/data/attribution-2026-12-12.json";
const sorted = (a: string[]) => [...a].sort();
const record = (id: string) => predictions.find((p) => p.id === id)!;
describe("v0.6 release integration", () => {
  it("imports exactly 81 lossless canonical objects after consolidating 3 duplicates", () => {
    expect(release.id).toBe(raw.schema_version);
    expect(raw.supersedes).toBe(previous.schema_version);
    expect(predictions.map((p) => p.release)).toEqual(raw.records);
    expect(predictions).toHaveLength(81);
    expect(allRecords).toHaveLength(169);
    expect(new Set(allRecords.map((p) => p.id)).size).toBe(169);
    expect(evidenceSources).toEqual([
      ...registry.sources,
      ...researchSupplement.sources,
    ]);
    expect(categories).toHaveLength(13);
    expect(
      validateDataset(
        predictions,
        categories.map((c) => c.name),
        AS_OF,
      ),
    ).toHaveLength(81);
    for (const p of predictions) {
      for (const e of p.evidence) {
        expect(e.note).not.toContain(".. ");
      }
    }
    expect(evidenceSources.find((s) => s.id === "N06")?.url).toContain(
      "/en-us/guide/airpods/",
    );
    expect(evidenceSources.find((s) => s.id === "N71")?.url).not.toContain(
      "/ci/",
    );
    expect(evidenceSources.find((s) => s.id === "N72")?.url).not.toContain(
      "/is-is/",
    );
    expect(evidenceSources.find((s) => s.id === "P02")?.url).toBe(
      "https://archive.org/details/ageofspiritualma00kurz",
    );
  });
  it("preserves original fields, assessments and versioned download bytes", () => {
    const historyAssessments = new Set(
      predictions.flatMap((p) =>
        (p.release!.revision_history ?? []).map((h) =>
          JSON.stringify(h.previous_assessment),
        ),
      ),
    );
    for (const old of prior.records) {
      expect(historyAssessments.has(JSON.stringify(old.assessment))).toBe(true);
    }
    expect(originalIntake).toHaveLength(88);
    for (const p of originalIntake) {
      expect(p.provenance.raw["Prediction — imported lead"]).toBe(
        p.importedClaim,
      );
      expect(
        p.reconciliation?.conditional_outcome?.eligible_for_author_accuracy,
      ).toBe(false);
      expect(p.research.history.map((h) => h.date)).toEqual([
        "2026-10-14",
        "2026-10-15",
        ...(["EXE-019", "EXE-026"].includes(p.id) ? [AS_OF] : []),
      ]);
    }
    for (const manifest of [
      manifestV03,
      manifestV04,
      manifestV05,
      manifestV06,
    ]) {
      const folder = `kurzweil_verification_v${manifest.release.replace(".", "_")}_package`;
      const destination = `public/data/releases/v${manifest.release}`;
      expect(
        fs
          .readFileSync(`${destination}/MANIFEST.json`)
          .equals(fs.readFileSync(`${folder}/MANIFEST.json`)),
      ).toBe(true);
      for (const f of manifest.files) {
        const bytes = fs.readFileSync(`${folder}/${f.name}`);
        expect(createHash("sha256").update(bytes).digest("hex")).toBe(f.sha256);
        expect(fs.readFileSync(`${destination}/${f.name}`).equals(bytes)).toBe(
          true,
        );
      }
    }
  });
  it("carries forward all but K036 unchanged and preserves the full audit date", () => {
    expect(raw.full_audit_as_of).toBe("2026-10-15");
    expect(raw.as_of).toBe("2027-01-02");
    expect(raw.updated_ids).toEqual(["K036"]);
    const rest = (r: { id: string }) => r.id !== "K036";
    expect(raw.records.filter(rest)).toEqual(previous.records.filter(rest));
    expect(registry.sources.slice(0, -2)).toEqual(oldRegistry.sources);
    const current = record("K036");
    const old = previous.records.find((r) => r.id === current.id)!;
    expect(current.assessment.lastReviewedAt).toBe(AS_OF);
    expect(current.release?.assessment.verdict_qualifier).toBeNull();
    expect(current.release?.revision_history?.slice(0, -1)).toEqual(
      old.revision_history,
    );
    expect(current.release?.evidence.slice(0, -2)).toEqual(old.evidence);
    for (const mode of READINGS) {
      expect(current.release?.interpretations?.[mode].criterion).toBe(
        old.interpretations[mode].criterion,
      );
      expect(metrics.views[mode].eligible_ids).toEqual(
        metrics.views.reference.eligible_ids,
      );
    }
  });
  it("retains the earlier judgment and explains each changed reading", () => {
    const rows = parse(
      fs.readFileSync("kurzweil_verification_v0_6_package/changes.v0.6.csv"),
      { columns: true, bom: true },
    ) as Record<string, string>[];
    for (const old of previous.records) {
      const current = record(old.id).release!;
      expect(current.target.deadline_year).toBe(old.target.deadline_year);
      for (const view of READINGS) {
        const before = old.interpretations[view].verdict;
        const after = current.interpretations![view].verdict;
        if (before === after) continue;
        const row = rows.find((c) => c.record_id === old.id);
        expect(row?.[`v05_${view}`]).toBe(before);
        expect(row?.[`v06_${view}`]).toBe(after);
        expect(row?.reason).toBeTruthy();
        expect(current.revision_history).toContainEqual(
          expect.objectContaining({
            from_version: "0.5",
            previous_assessment: old.assessment,
          }),
        );
      }
    }
  });
  it("shares attribution separately from the assessed paraphrases", () => {
    const download = JSON.parse(
      fs.readFileSync("public/data/predictions.json", "utf8"),
    );
    expect(download.release).toBe(release.id);
    expect(download.predictions).toHaveLength(predictions.length);
    for (const p of download.predictions) {
      const key = p.id as keyof typeof attribution.records;
      expect(p.attribution).toEqual(attribution.records[key]);
      if (p.release.publication.forecast_year === 1999)
        expect(p.attribution).toBeDefined();
      expect(p.wordingKind).toBe("EDITORIAL_PARAPHRASE");
      expect(p.originalWording).toBeNull();
    }
  });
  for (const mode of READINGS)
    it(`recomputes ${mode} native and common cohorts with exact contributing IDs`, () => {
      for (const common of [false, true]) {
        const rows = (common ? commonCohort(predictions) : predictions).map(
          (p) => selectReading(p, mode),
        );
        const s = summarize(rows, AS_OF),
          m = common
            ? metrics.common_cohort_excluding_deadline_boundary[mode]
            : metrics.views[mode];
        expect(s.eligible).toBe(m.n);
        expect(s.onTime).toBe(m.on_time);
        expect(s.realized).toBe(m.fully_realized_by_review);
        expect(s.onTimeRate).toBe(m.on_time_rate);
        expect(s.realizationRate).toBe(m.realization_rate);
        expect(s.currentUnknown).toBe(0);
        expect(sorted(s.eligibleIds)).toEqual(sorted(m.eligible_ids));
        expect(sorted(s.onTimeIds)).toEqual(sorted(m.on_time_ids));
        expect(sorted(s.realizedIds)).toEqual(sorted(m.fully_realized_ids));
        const filtered = filterRecords(
          allRecords,
          {
            ...defaultFilters,
            reading: mode,
            cohort: common ? "common" : "eligible",
          },
          AS_OF,
        );
        expect(sorted(filtered.map((p) => p.id))).toEqual(
          sorted(m.eligible_ids),
        );
      }
      for (const c of categories) {
        const s = summarize(
          predictions
            .filter((p) => p.category === c.name)
            .map((p) => selectReading(p, mode)),
          AS_OF,
        );
        const m =
          metrics.by_category[c.name as keyof typeof metrics.by_category]?.[
            mode
          ];
        expect(s.eligible).toBe(m?.n ?? 0);
        expect(s.onTime).toBe(m?.on_time ?? 0);
      }
    });
  it("unifies K036 across all readings and keeps future claims pending in Charitable", () => {
    for (const mode of READINGS) {
      const k036 = selectReading(record("K036"), mode);
      expect(k036.deadline.year).toBe(2026);
      expect(verdict(k036, AS_OF)).toBe("PARTIAL");
      expect(eligibleRecords([k036], AS_OF)).toEqual([k036]);
    }
    const early = predictions
      .map((p) => selectReading(p, "broader"))
      .filter(
        (p) =>
          verdict(p, AS_OF) === "CORRECT" && deadlineOutcome(p) === "NOT_DUE",
      );
    expect(early).toHaveLength(0);
    expect(
      predictions.filter(
        (p) => p.release?.assessment.at_deadline === "NOT_DUE",
      ),
    ).toHaveLength(14);
    expect(
      filterRecords(
        allRecords,
        { ...defaultFilters, cohort: "undated" },
        AS_OF,
      ),
    ).toHaveLength(2);
  });
  it("retains exact events across all readings, evidence bounds and editorial eras without inventing first years", () => {
    expect(verdict(record("K001"), AS_OF)).toBe("CORRECT");
    expect(record("K001").release?.timing?.drift_range_years).toEqual([-3, -1]);
    expect(driftYears(record("K001"), AS_OF)).toBeNull();
    expect(driftYears(selectReading(record("K033"), "reference"), AS_OF)).toBe(
      4,
    );
    expect(driftYears(selectReading(record("K033"), "strict"), AS_OF)).toBe(4);
    expect(driftYears(selectReading(record("K033"), "broader"), AS_OF)).toBe(3);
    expect(record("K002").assessment.firstAchievementYear).toBeNull();
    expect(record("K002").release?.timing?.documented_by_year).toBe(2008);
    expect(record("K051").release?.timing).toMatchObject({
      kind: "DOCUMENTED_BY",
      documented_by_year: 2017,
      first_full_achievement_year: null,
    });
    expect(driftYears(record("K051"), AS_OF)).toBeNull();
    for (const p of predictions.filter(
      (p) => p.release?.timing?.kind === "EDITORIAL_ERA_BOUND",
    )) {
      expect(p.assessment.firstAchievementYear).toBeNull();
      expect(driftYears(p, AS_OF)).toBeNull();
    }
  });
  it("keeps conditional and non-scoring comparators outside every author cohort", () => {
    expect(
      originalIntake.filter(
        (p) =>
          p.reconciliation?.conditional_outcome?.assessment_basis ===
          "CONDITIONAL_ON_IMPORTED_WORDING_NOT_VERIFIED_ATTRIBUTION",
      ),
    ).toHaveLength(46);
    expect(eligibleRecords(originalIntake, AS_OF)).toEqual([]);
    expect(summarize(allRecords, AS_OF).eligible).toBe(65);
    for (const id of ["K041", "K048", "K064", "K083"]) {
      const p = record(id);
      expect(p.release?.non_scoring_comparators?.length).toBeGreaterThan(0);
      expect(summarize([p], AS_OF).collected).toBe(1);
    }
  });
  it("round-trips reading URLs and exports the selected criteria and outcomes", () => {
    const f = { ...defaultFilters, reading: "strict" as const, q: "K036" };
    expect(parseFilters(new URLSearchParams(serializeFilters(f)))).toEqual(f);
    const rows = filterRecords(allRecords, f, AS_OF);
    expect(rows).toHaveLength(1);
    const csv = parse(exportCsv(rows, AS_OF), { columns: true }) as Record<
      string,
      string
    >[];
    expect(csv[0].Reading).toBe("strict");
    expect(csv[0]["At deadline"]).toBe("PARTLY_FULFILLED");
    expect(csv[0]["Confirmed deadline"]).toBe("2026");
    expect(csv[0]["Deadline metrics eligible"]).toBe("true");
    expect(csv[0]["Review date"]).toBe(AS_OF);
    expect(csv[0]["Reading evidence source IDs"]).toContain("E27; E28");
    expect(reviewOutcome(record("K033"))).toBe("FULFILLED");
  });
  it("rejects promotion of future eligibility or rewritten reference history fields", () => {
    const p = structuredClone(record("K021"));
    p.release!.interpretations!.strict.eligible_for_deadline_metrics = true;
    expect(() =>
      validateDataset(
        [p],
        categories.map((c) => c.name),
        AS_OF,
      ),
    ).toThrow(/eligible deadline/);
    const q = structuredClone(record("K002"));
    q.assessment.firstAchievementYear = 2008;
    expect(() =>
      validateDataset(
        [q],
        categories.map((c) => c.name),
        AS_OF,
      ),
    ).toThrow(/evidence bound/);
  });
});
