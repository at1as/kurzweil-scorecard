import {
  selectReading,
  readingOf,
  commonCohort,
  deadlineOutcome,
  reviewOutcome,
} from "./interpretations";
import { type Reading, READINGS } from "./evidence-model";
import { claim, type Prediction } from "./model";
import {
  canonicalRecords,
  deadlineYear,
  driftYears,
  eligibleRecords,
  forecastHorizon,
  isVerified,
  verdict,
} from "./scoring";
export const VIEWS = [
  "all",
  "intake",
  "verified",
  "fulfilled",
  "misses",
  "future",
] as const;
export type View = (typeof VIEWS)[number];
export const SORTS = [
  "prediction",
  "category",
  "made",
  "target",
  "verdict",
  "atDeadline",
  "atReview",
  "actual",
  "drift",
] as const;
export type Filters = {
  reading: Reading;
  q: string;
  category: string;
  tag: string;
  source: string;
  publication: string;
  target: string;
  verification: string;
  verdict: string;
  type: string;
  horizon: string;
  cohort: string;
  view: View;
  sort: (typeof SORTS)[number];
  order: "asc" | "desc";
  page: number;
  size: number;
};
export const defaultFilters: Filters = {
  reading: "reference",
  q: "",
  category: "",
  tag: "",
  source: "",
  publication: "",
  target: "",
  verification: "",
  verdict: "",
  type: "",
  horizon: "",
  cohort: "",
  view: "all",
  sort: "prediction",
  order: "asc",
  page: 1,
  size: 15,
};
export function parseFilters(params: URLSearchParams): Filters {
  const f = { ...defaultFilters };
  for (const key of [
    "q",
    "category",
    "tag",
    "source",
    "publication",
    "target",
    "verification",
    "verdict",
    "type",
    "horizon",
    "cohort",
  ] as const)
    f[key] = (params.get(key) ?? "").slice(0, 1000);
  const reading = params.get("reading");
  if (READINGS.includes(reading as Reading)) f.reading = reading as Reading;
  const view = params.get("view");
  if (VIEWS.includes(view as View)) f.view = view as View;
  const sort = params.get("sort");
  if (SORTS.includes(sort as Filters["sort"])) f.sort = sort as Filters["sort"];
  f.order = params.get("order") === "desc" ? "desc" : "asc";
  const page = Number(params.get("page"));
  if (Number.isSafeInteger(page) && page > 0) f.page = Math.min(page, 100000);
  const size = Number(params.get("size"));
  if ([15, 30, 60, 100].includes(size)) f.size = size;
  return f;
}
export function serializeFilters(filters: Filters) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters))
    if (value !== defaultFilters[key as keyof Filters])
      params.set(key, String(value));
  return params.toString();
}
export function scorecardUrl(filters: Partial<Filters> = {}) {
  const query = serializeFilters({ ...defaultFilters, ...filters });
  return `/predictions/${query ? `?${query}` : ""}`;
}
export function decade(year: number | null) {
  return year === null ? "Unresolved" : `${Math.floor(year / 10) * 10}s`;
}
export function targetDecade(p: Prediction) {
  if (p.deadline.precision !== "UNCONFIRMED") return decade(deadlineYear(p));
  // Browse provisional labels only. Never convert these values into confirmed deadlines.
  const years = p.deadline.originalText.match(/\d{4}/g)?.map(Number) ?? [];
  const values = [...new Set(years.map(decade))];
  return values.length === 1 ? values[0] : "Unresolved";
}
export function publicationDecade(p: Prediction) {
  const confirmed = p.sources.find(
    (s) => s.publicationYearVerified && s.publicationYear !== null,
  );
  const source =
    confirmed ??
    (p.assessment.state === "VERIFIED"
      ? undefined
      : p.sources.find((s) => s.publicationYear !== null));
  return decade(source?.publicationYear ?? null);
}
export function horizonGroup(p: Prediction) {
  const h = forecastHorizon(p);
  return h === null
    ? "Unresolved"
    : h < 10
      ? "0–9 years"
      : h < 20
        ? "10–19 years"
        : h < 30
          ? "20–29 years"
          : "30+ years";
}
export function futureCandidate(p: Prediction, asOf: string) {
  if (p.deadline.precision !== "UNCONFIRMED")
    return p.deadline.exactDate
      ? p.deadline.exactDate >= asOf
      : (p.deadline.year ?? 0) >= Number(asOf.slice(0, 4));
  const years = p.deadline.originalText.match(/\d{4}/g)?.map(Number) ?? [];
  return years.length > 0 && Math.min(...years) > Number(asOf.slice(0, 4));
}
// Conditional outcomes describe the imported wording, never a scored verdict.
export function ledgerVerdict(p: Prediction, asOf: string) {
  if (!p.reconciliation) return verdict(p, asOf);
  const outcome = p.reconciliation.conditional_outcome?.verdict;
  return outcome === "WRONG" ? "MISSED" : (outcome ?? "LINKED");
}
export function filterRecords(
  records: Prediction[],
  filters: Filters,
  asOf: string,
) {
  records = records.map((p) => selectReading(p, filters.reading));
  const common = new Set(commonCohort(records).map((p) => p.id));
  const eligible = new Set(eligibleRecords(records, asOf).map((p) => p.id));
  const canonical = new Set(canonicalRecords(records).map((p) => p.id));
  const words = filters.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return records.filter((p) => {
    const v = verdict(p, asOf);
    if (
      filters.view === "intake" ? !p.reconciliation : Boolean(p.reconciliation)
    )
      return false;
    if (filters.view === "verified" && !isVerified(p, asOf)) return false;
    if (filters.view === "fulfilled" && !["CORRECT", "LATE"].includes(v))
      return false;
    if (filters.view === "misses" && v !== "MISSED") return false;
    if (filters.view === "future" && !futureCandidate(p, asOf)) return false;
    if (filters.category && p.category !== filters.category) return false;
    if (filters.tag && !p.tags.includes(filters.tag)) return false;
    if (filters.source && !p.sources.some((s) => s.title === filters.source))
      return false;
    if (filters.publication && publicationDecade(p) !== filters.publication)
      return false;
    if (filters.target && targetDecade(p) !== filters.target) return false;
    if (filters.verification && p.assessment.state !== filters.verification)
      return false;
    // Preserve existing links filtering the whole original intake by review status.
    if (
      filters.verdict &&
      filters.verdict !== v &&
      filters.verdict !== ledgerVerdict(p, asOf)
    )
      return false;
    if (filters.type && p.claimType !== filters.type) return false;
    if (filters.horizon && horizonGroup(p) !== filters.horizon) return false;
    if (filters.cohort === "common" && !common.has(p.id)) return false;
    if (
      filters.cohort === "on-time" &&
      (!eligible.has(p.id) || p.assessment.atDeadline !== "FULL")
    )
      return false;
    if (
      filters.cohort === "realized" &&
      (!eligible.has(p.id) || p.assessment.atReview !== "FULL")
    )
      return false;
    if (filters.cohort === "new" && !p.release?.is_new_in_v03) return false;
    if (filters.cohort === "undated" && p.deadline.year !== null) return false;
    if (filters.cohort === "eligible" && !eligible.has(p.id)) return false;
    if (filters.cohort === "canonical" && !canonical.has(p.id)) return false;
    if (
      filters.cohort === "drift" &&
      (!canonical.has(p.id) || driftYears(p, asOf) === null)
    )
      return false;
    const haystack = [
      p.id,
      p.release?.legacy_relations.map((r) => r.legacy_id).join(" "),
      p.reconciliation?.reason,
      p.importedClaim,
      p.originalWording,
      p.normalizedClaim,
      p.category,
      p.tags.join(" "),
      p.sources.map((s) => s.title).join(" "),
      p.deadline.originalText,
      p.research.notes,
    ]
      .join(" ")
      .toLowerCase();
    return words.every((word) => haystack.includes(word));
  });
}
/** Archived timing describes Balanced. Other criteria can have different evidence bounds. */
export function ledgerTiming(p: Prediction, asOf: string) {
  const reading = readingOf(p);
  const release = p.release;
  const drift = driftYears(p, asOf);
  if (
    !reading ||
    !p.selectedReading ||
    p.selectedReading === "reference" ||
    reading.same_as_reference
  ) {
    return {
      actual: p.assessment.firstAchievementYear,
      documented: release?.assessment.full_achievement_documented_by_year,
      interval: release?.assessment.drift_range_years,
      kind: release?.timing?.kind,
      label: release?.timing?.label,
      drift,
    };
  }
  const year = reading.documented_by_year;
  // Only exact events admitted by the scoring rules have a first year.
  if (year !== null && drift !== null) {
    return {
      actual: year,
      kind: "EXACT_EVENT",
      label: `${year}; ${drift > 0 ? "+" : ""}${drift} years`,
      drift,
    };
  }
  return {
    actual: null,
    documented: year,
    kind: year === null ? "UNESTABLISHED" : "DOCUMENTED_BY",
    label:
      year !== null
        ? `Documented by ${year}`
        : reading.at_deadline === "NOT_DUE"
          ? "Deadline not yet reached"
          : "Full realization unestablished",
    drift,
  };
}

export function verdictQualifier(p: Prediction) {
  const assessment = p.release?.assessment;
  const qualifier = assessment?.verdict_qualifier;
  // The archived v0.5 qualifier predates the corrected 2026 deadline.
  if (qualifier === "REFERENCE_DATE_2025" && p.deadline.year !== 2025)
    return "";
  if (qualifier) return qualifier;
  if (p.id === "K033" && !p.release?.timing && assessment?.drift_range_years)
    return "Hardware proxy; approximately 3–4 years; excluded from default statistics";
  return "";
}

export function sortValue(
  p: Prediction,
  key: Filters["sort"],
  asOf: string,
): string | number | undefined {
  switch (key) {
    case "prediction":
      return claim(p);
    case "category":
      return p.category;
    case "made":
      return p.sources[0].publicationYear ?? undefined;
    case "target":
      return (
        deadlineYear(p) ??
        (Number(p.deadline.originalText.match(/\d{4}/)?.[0]) || undefined)
      );
    case "verdict":
      return ledgerVerdict(p, asOf);
    case "atDeadline":
      return deadlineOutcome(p);
    case "atReview":
      return reviewOutcome(p);
    case "actual":
      return ledgerTiming(p, asOf).actual ?? undefined;
    case "drift":
      return driftYears(p, asOf) ?? undefined;
  }
}
export function exportCsv(records: Prediction[], asOf: string) {
  const header = [
    "ID",
    "Prediction (editorial/imported)",
    "Category",
    "Tags",
    "Claimed source",
    "Publication year",
    "Publication year verified",
    "Target text",
    "Confirmed deadline",
    "Verdict",
    "Verification",
    "Canonical",
    "At deadline",
    "At review",
    "Actual year",
    "Drift years",
    "Review date",
    "Source URLs",
    "Evidence URLs",
    "Provenance file",
    "Provenance row",
    "Snapshot date",
    "Reading evidence source IDs",
    "Reading",
    "Criterion",
    "Changed conditions",
    "Attribution confidence",
    "Outcome confidence at deadline",
    "Outcome confidence by review",
    "Timing confidence",
    "Timing kind",
    "Timing label",
    "Deadline metrics eligible",
    "Verdict qualifier",
    "Documented by year (not first year)",
    "Drift interval",
    "Metric exclusion",
    "Scope",
  ];
  const escape = (value: unknown) => {
    const text = String(value ?? "");
    return (
      '"' +
      (/^[\s]*[=+\-@]/.test(text) ? "'" + text : text).replaceAll('"', '""') +
      '"'
    );
  };
  return [
    header,
    ...records.map((p) => {
      const timing = ledgerTiming(p, asOf);
      const reading = readingOf(p);
      return [
        p.id,
        claim(p),
        p.category,
        p.tags.join("; "),
        p.sources.map((s) => s.title).join("; "),
        p.sources[0].publicationYear,
        p.sources[0].publicationYearVerified,
        p.deadline.originalText,
        p.deadline.exactDate ?? p.deadline.year,
        verdict(p, asOf),
        p.assessment.state,
        p.canonical,
        deadlineOutcome(p),
        reviewOutcome(p),
        timing.actual,
        timing.drift,
        p.assessment.lastReviewedAt,
        p.sources
          .map((s) => s.url)
          .filter(Boolean)
          .join("; "),
        p.evidence.map((e) => e.url).join("; "),
        p.provenance.inputFile,
        p.provenance.row,
        asOf,
        reading?.evidence_source_ids.join("; "),
        p.selectedReading ?? "reference",
        p.successCriteria,
        reading?.relaxed_or_changed_conditions.join("; "),
        p.release?.attribution_confidence,
        p.release?.outcome_confidence?.at_deadline,
        p.release?.outcome_confidence?.at_review,
        p.release?.timing_confidence,
        timing.kind,
        timing.label,
        eligibleRecords([p], asOf).length > 0,
        verdictQualifier(p),
        timing.documented,
        timing.interval?.join("–"),
        p.assessment.exclusionReason,
        p.release
          ? "Selected curated subset; not lifetime accuracy"
          : "Original intake research history",
      ];
    }),
  ]
    .map((row) => row.map(escape).join(","))
    .join("\r\n");
}
