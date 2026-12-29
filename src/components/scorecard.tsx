"use client";
import { useEffect, useMemo, useState } from "react";
import { sitePath } from "@/lib/site-path";
import { EvidenceLink } from "./evidence-panel";
import { usePathname } from "next/navigation";
import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
  type PaginationState,
} from "@tanstack/react-table";
import {
  Search,
  SlidersHorizontal,
  Download,
  Link2,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  X,
  ArrowUpRight,
} from "lucide-react";
import {
  claim,
  CLAIM_TYPES,
  LABELS,
  REVIEW_STATES,
  TYPE_LABELS,
  VERDICTS,
  type Prediction,
} from "@/lib/model";
import { driftLabel, driftYears, verdict } from "@/lib/scoring";
import {
  defaultFilters,
  exportCsv,
  ledgerTiming,
  ledgerVerdict,
  verdictQualifier,
  filterRecords,
  parseFilters,
  publicationDecade,
  serializeFilters,
  sortValue,
  targetDecade,
  VIEWS,
  type Filters,
} from "@/lib/filters";
import {
  deadlineOutcome,
  reviewOutcome,
  displayOutcome,
} from "@/lib/interpretations";
import { ReadingSegmented } from "./reading-segmented";
import { Badge } from "./ui";

const intakeLabels: Record<string, string> = {
  CORRECT: LABELS.CORRECT,
  LATE: LABELS.LATE,
  PARTIAL: LABELS.PARTIAL,
  MISSED: LABELS.MISSED,
  PENDING: LABELS.PENDING,
  LINKED: "Linked / split claim",
  UNREVIEWED: "Unreviewed (all leads)",
};
const VIEW_LABELS = {
  all: "Reviewed predictions",
  intake: "Original intake",
  verified: "Assessed",
  fulfilled: "On time + late",
  misses: "Missed",
  future: "Upcoming",
};
const unique = (items: string[]) => [...new Set(items)].sort();
function cleanSource(value: string) {
  return value.replace(/\*/g, "").replace(/【[^】]*】/g, "");
}

export function Scorecard({
  records,
  intake,
  categoryNames,
  asOf,
}: {
  records: Prediction[];
  intake: Prediction[];
  categoryNames: string[];
  asOf: string;
}) {
  const pathname = usePathname();
  const [filters, setFilters] = useState<Filters>(defaultFilters);
  const [more, setMore] = useState(false);
  const [researchColumns, setResearchColumns] = useState(false);
  const [copyStatus, setCopyStatus] = useState("");

  useEffect(() => {
    const sync = () =>
      setFilters(parseFilters(new URLSearchParams(window.location.search)));
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, [pathname]);

  const allRecords = useMemo(() => [...records, ...intake], [records, intake]);
  const isIntake = filters.view === "intake";
  const population = isIntake ? intake : records;

  function update(values: Partial<Filters>, resetPage = true) {
    const current = parseFilters(new URLSearchParams(window.location.search));
    const next = { ...current, ...values, ...(resetPage ? { page: 1 } : {}) };
    setFilters(next);
    const query = serializeFilters(next);
    window.history.replaceState(
      window.history.state,
      "",
      sitePath(`${pathname}${query ? `?${query}` : ""}`),
    );
  }

  function resetAll() {
    setFilters(defaultFilters);
    window.history.replaceState(window.history.state, "", sitePath(pathname));
  }

  const filtered = useMemo(
    () => filterRecords(allRecords, filters, asOf),
    [allRecords, filters, asOf],
  );
  const columns = useMemo<ColumnDef<Prediction>[]>(
    () => [
      {
        id: "prediction",
        header: "Prediction",
        accessorFn: (p) => sortValue(p, "prediction", asOf),
        cell: ({ row }) => (
          <EvidenceLink
            predictionId={row.original.id}
            reading={row.original.selectedReading ?? "reference"}
            className="prediction-cell"
          >
            <span className="row-id">{row.original.id}</span>
            <strong>{claim(row.original)}</strong>
            <span className="row-source">
              {cleanSource(row.original.sources[0].title)}
            </span>
          </EvidenceLink>
        ),
      },
      {
        id: "category",
        header: "Field",
        accessorFn: (p) => p.category,
        cell: ({ row }) => (
          <span className="category-cell">{row.original.category}</span>
        ),
      },
      {
        id: "made",
        header: "Prediction made",
        accessorFn: (p) => sortValue(p, "made", asOf),
        sortUndefined: "last",
        cell: ({ row }) => (
          <span className="year-cell">
            {row.original.sources[0].publicationYear ?? "—"}
            <small>
              {row.original.sources[0].publicationYearVerified
                ? "Confirmed"
                : "Attributed"}
            </small>
          </span>
        ),
      },
      {
        id: "target",
        header: "Target year",
        accessorFn: (p) => sortValue(p, "target", asOf),
        sortUndefined: "last",
        cell: ({ row }) => (
          <span className="year-cell">
            {row.original.deadline.exactDate ??
              row.original.deadline.year ??
              row.original.deadline.originalText}
            <small>
              {row.original.deadline.precision === "UNCONFIRMED"
                ? "Undated"
                : "Target year"}
            </small>
          </span>
        ),
      },
      {
        id: "verdict",
        header: isIntake ? "Outcome" : "Verdict",
        accessorFn: (p) => ledgerVerdict(p, asOf),
        cell: ({ row }) => (
          <div>
            {row.original.reconciliation ? (
              <span className="badge">
                {intakeLabels[row.getValue<string>("verdict")]}
                <small className="qualifier">Original intake record</small>
              </span>
            ) : (
              <Badge
                verdict={verdict(row.original, asOf)}
                disputed={row.original.assessment.disputed}
              />
            )}
            {verdictQualifier(row.original) && (
              <small className="qualifier">
                {verdictQualifier(row.original).replaceAll("_", " ")}
              </small>
            )}
            {row.original.release?.source_verification.state.startsWith(
              "REPORTED_ATTRIBUTION",
            ) && (
              <small className="qualifier">Secondary source attribution</small>
            )}
          </div>
        ),
      },
      {
        id: "atDeadline",
        header: "At original deadline",
        accessorFn: (p) => deadlineOutcome(p),
        cell: ({ row }) => (
          <span className="outcome-cell">
            {displayOutcome(deadlineOutcome(row.original))}
          </span>
        ),
      },
      {
        id: "atReview",
        header: "By review date",
        accessorFn: (p) => reviewOutcome(p),
        cell: ({ row }) => (
          <span className="outcome-cell">
            {displayOutcome(reviewOutcome(row.original))}
          </span>
        ),
      },
      {
        id: "actual",
        header: "Actual year",
        accessorFn: (p) => sortValue(p, "actual", asOf),
        sortUndefined: "last",
        cell: ({ row }) => (
          <span className="numeric">
            {row.getValue<number | undefined>("actual") ?? "—"}
          </span>
        ),
      },
      {
        id: "drift",
        header: "Timing / known by",
        accessorFn: (p) => sortValue(p, "drift", asOf),
        sortUndefined: "last",
        cell: ({ row }) => (
          <span className="numeric">
            {ledgerTiming(row.original, asOf).label ||
              driftLabel(driftYears(row.original, asOf))}
          </span>
        ),
      },
    ],
    [asOf, isIntake],
  );
  const effectivePage = Math.min(
    filters.page - 1,
    Math.max(0, Math.ceil(filtered.length / filters.size) - 1),
  );
  const sorting: SortingState = [
    { id: filters.sort, desc: filters.order === "desc" },
  ];
  const pagination: PaginationState = {
    pageIndex: effectivePage,
    pageSize: filters.size,
  };
  const table = useReactTable({
    data: filtered,
    columns,
    autoResetPageIndex: false,
    getRowId: (row) => row.id,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    state: {
      sorting,
      pagination,
      columnVisibility: {
        made: researchColumns,
        atDeadline: researchColumns,
        atReview: researchColumns,
        actual: researchColumns,
        drift: researchColumns,
      },
    },
    enableSortingRemoval: false,
    onSortingChange: (updater) => {
      const next = typeof updater === "function" ? updater(sorting) : updater;
      update({
        sort: (next[0]?.id ?? "prediction") as Filters["sort"],
        order: next[0]?.desc ? "desc" : "asc",
      });
    },
    onPaginationChange: (updater) => {
      const next =
        typeof updater === "function" ? updater(pagination) : updater;
      update({ page: next.pageIndex + 1, size: next.pageSize }, false);
    },
  });
  const activeKeys = (
    [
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
    ] as const
  ).filter((key) => filters[key]);
  function download() {
    const csv = exportCsv(
      table.getPrePaginationRowModel().rows.map((row) => row.original),
      asOf,
    );
    const url = URL.createObjectURL(
      new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = `kurzweil-selection-${asOf}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopyStatus("View link copied");
    } catch {
      setCopyStatus("Copy this view’s URL from your address bar");
    }
    setTimeout(() => setCopyStatus(""), 4000);
  }
  const select = (
    key: keyof Filters,
    label: string,
    options: { value: string; label: string }[],
  ) => (
    <label className="filter-label">
      {label}
      <select
        aria-label={label}
        value={String(filters[key])}
        onChange={(e) => update({ [key]: e.target.value })}
      >
        <option value="">All {label.toLowerCase()}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
  const opts = (items: string[]) =>
    items.map((value) => ({ value, label: value }));
  return (
    <div className="scorecard">
      <div className="ledger-controls">
        <ReadingSegmented
          value={filters.reading}
          onChange={(reading) => update({ reading })}
          ariaLabel="Interpretation"
        />
        <button
          className="text-button"
          aria-pressed={researchColumns}
          onClick={() => setResearchColumns(!researchColumns)}
        >
          {researchColumns ? "Hide research columns" : "Show research columns"}
        </button>
      </div>
      {filters.reading !== "reference" && (
        <p className="table-note">
          {filters.reading === "strict"
            ? "Literal enforces the stated mechanism, form factor, scope, and adoption bar closely."
            : "Charitable allows reasonable functional substitutes or scope relaxations. Select any row to see what changed."}
        </p>
      )}
      <div className="view-tabs" role="group" aria-label="Prediction views">
        {VIEWS.map((view) => (
          <button
            key={view}
            aria-pressed={filters.view === view}
            onClick={() =>
              update({
                view,
                verdict:
                  view !== "intake" && filters.verdict === "LINKED"
                    ? ""
                    : filters.verdict,
              })
            }
          >
            {VIEW_LABELS[view]}
            {view === "all" && <span>{records.length}</span>}
            {view === "intake" && <span>{intake.length}</span>}
          </button>
        ))}
      </div>
      <div className="filter-panel">
        <div className="search-row">
          <label className="search-box">
            <Search size={18} />
            <span className="sr-only">Search predictions</span>
            <input
              type="search"
              placeholder="Search predictions, technologies, sources…"
              value={filters.q}
              onChange={(e) => update({ q: e.target.value })}
            />
            {filters.q && (
              <button
                onClick={() => update({ q: "" })}
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </label>
          <button
            className={`button button-small ${more ? "selected" : ""}`}
            onClick={() => setMore(!more)}
            aria-expanded={more}
            aria-controls="advanced-filters"
          >
            <SlidersHorizontal size={15} />
            Filters
            {activeKeys.length > 0 && (
              <span className="filter-count">{activeKeys.length}</span>
            )}
          </button>
        </div>
        <div className="primary-filters">
          {select("category", "Categories", opts(categoryNames))}
          {select(
            "verdict",
            isIntake ? "Conditional outcomes" : "Verdicts",
            isIntake
              ? Object.entries(intakeLabels).map(([value, label]) => ({
                  value,
                  label,
                }))
              : VERDICTS.map((value) => ({ value, label: LABELS[value] })),
          )}
          {select(
            "source",
            "Sources",
            unique(
              population.flatMap((p) => p.sources.map((s) => s.title)),
            ).map((value) => ({ value, label: cleanSource(value) })),
          )}
        </div>
        <div id="advanced-filters" className="advanced-filters" hidden={!more}>
          {select(
            "tag",
            "Subcategories",
            opts(unique(population.flatMap((p) => p.tags))),
          )}
          {select(
            "publication",
            "Publication decades",
            opts(unique(population.map(publicationDecade))),
          )}
          {select(
            "target",
            "Target decades",
            opts(unique(population.map(targetDecade))),
          )}
          {select(
            "verification",
            "Verification states",
            opts([...REVIEW_STATES]),
          )}
          {select(
            "type",
            "Prediction types",
            CLAIM_TYPES.map((value) => ({ value, label: TYPE_LABELS[value] })),
          )}
          {select("cohort", "Cohorts", [
            { value: "eligible", label: "Deadlines passed (scored)" },
            { value: "canonical", label: "Reviewed predictions only" },
            { value: "common", label: "Common scored cohort (all 3 readings)" },
            { value: "new", label: "Added in v0.3" },
            { value: "undated", label: "No usable deadline" },
            { value: "on-time", label: "On time" },
            { value: "realized", label: "On time + late" },
            { value: "drift", label: "With exact timing drift" },
          ])}
        </div>
        {activeKeys.length > 0 && (
          <div className="active-filters">
            {activeKeys.map((key) => (
              <button key={key} onClick={() => update({ [key]: "" })}>
                {key}: {String(filters[key])}
                <X size={12} />
                <span className="sr-only">Remove filter</span>
              </button>
            ))}
            <button className="clear-filters" onClick={resetAll}>
              Clear all
            </button>
          </div>
        )}
      </div>
      <div className="results-toolbar">
        <p role="status" aria-live="polite">
          <strong>{filtered.length}</strong> of {population.length} records
          <span> · Reviewed {asOf}</span>
        </p>
        <div>
          <span className="copy-status" aria-live="polite">
            {copyStatus}
          </span>
          <button className="text-button" onClick={copy}>
            <Link2 size={15} />
            Share view
          </button>
          <button
            className="text-button"
            onClick={download}
            disabled={filtered.length === 0}
          >
            <Download size={15} />
            Export CSV
          </button>
        </div>
      </div>
      {filters.view === "intake" && (
        <p className="table-note">
          These {intake.length} original leads remain unreviewed and outside the
          scores. Outcomes assume the imported wording. The CSV keeps the
          original unreviewed status. Select a row to see its sources and any
          linked forecasts.
        </p>
      )}
      {filters.view === "future" && (
        <p className="table-note">
          Upcoming predictions whose deadlines have not arrived yet. They stay
          out of the scorecard rates until their deadlines pass.
        </p>
      )}
      <div className="table-scroll scorecard-table-wrap">
        <table
          className={`scorecard-table ${researchColumns ? "research-table" : "concise-table"}`}
        >
          <caption className="sr-only">
            Prediction scorecard. Select any prediction to inspect its evidence.
            Sorting buttons are in column headings.
          </caption>
          <thead>
            {table.getHeaderGroups().map((group) => (
              <tr key={group.id}>
                {group.headers.map((header) => (
                  <th
                    key={header.id}
                    scope="col"
                    aria-sort={
                      header.column.getIsSorted() === "asc"
                        ? "ascending"
                        : header.column.getIsSorted() === "desc"
                          ? "descending"
                          : "none"
                    }
                  >
                    <button onClick={header.column.getToggleSortingHandler()}>
                      {flexRender(
                        header.column.columnDef.header,
                        header.getContext(),
                      )}
                      {header.column.getIsSorted() === "asc" ? (
                        <ArrowUp size={12} />
                      ) : header.column.getIsSorted() === "desc" ? (
                        <ArrowDown size={12} />
                      ) : (
                        <ArrowUpDown size={12} />
                      )}
                    </button>
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => (
              <tr key={row.original.id}>
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="no-results">
            <Search size={25} />
            <h3>
              {filters.q || activeKeys.length || filters.view === "all"
                ? "No matching predictions"
                : "No predictions in this view"}
            </h3>
            <p>
              {filters.view === "all"
                ? "Try a broader search or remove a filter."
                : "Try another view or clear your filters."}
            </p>
            <button className="button button-small" onClick={resetAll}>
              Show reviewed predictions <ArrowUpRight size={14} />
            </button>
          </div>
        )}
      </div>
      <div className="pagination">
        <div>
          {filtered.length
            ? `${effectivePage * filters.size + 1}–${Math.min((effectivePage + 1) * filters.size, filtered.length)}`
            : "0"}{" "}
          of {filtered.length} records
        </div>
        <label>
          Rows per page
          <select
            aria-label="Rows per page"
            value={filters.size}
            onChange={(e) => update({ size: Number(e.target.value) })}
          >
            {[15, 30, 60, 100].map((size) => (
              <option value={size} key={size}>
                {size}
              </option>
            ))}
          </select>
        </label>
        <div className="pagination-controls">
          <button
            aria-label="Previous page"
            disabled={!table.getCanPreviousPage()}
            onClick={() => table.previousPage()}
          >
            <ChevronLeft size={17} />
          </button>
          <span>
            Page {effectivePage + 1} of {Math.max(1, table.getPageCount())}
          </span>
          <button
            aria-label="Next page"
            disabled={!table.getCanNextPage()}
            onClick={() => table.nextPage()}
          >
            <ChevronRight size={17} />
          </button>
        </div>
      </div>
      <p className="footnote">
        A blank actual year means no exact first-achievement date has been
        established. CSV exports include every matching row, not just this page.
      </p>
    </div>
  );
}
