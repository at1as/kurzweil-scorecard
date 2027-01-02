import { pageMetadata } from "@/lib/site-meta";
import Link from "next/link";
import { EvidenceLink } from "@/components/evidence-panel";
import { ArrowRight } from "lucide-react";
import {
  AS_OF,
  AS_OF_LABEL,
  AUDIT_LABEL,
  REVIEW_LABEL,
  categories,
  evidenceSources,
  predictions,
  originalIntake,
} from "@/lib/data";
import { summarize, verdict } from "@/lib/scoring";
import { selectReading } from "@/lib/interpretations";
import {
  categoryResults,
  OUTCOME_ORDER,
  type CategoryResult,
  type ScoredOutcome,
} from "@/lib/publication";
import { claim } from "@/lib/model";
import { READINGS, type Reading } from "@/lib/evidence-model";
import { breakdownViews } from "@/lib/collection-breakdown";
import type {
  CapabilitySplitViews,
  SnapshotCounts,
  TypeSplit,
  UpcomingBet,
} from "@/lib/ledger-data";
import { StoryComparisonProvider } from "@/components/story-comparison-context";
import { StorySnapshot } from "@/components/story-snapshot";
import { CategoryExplorer } from "@/components/category-explorer";
import { CapabilityAdoption } from "@/components/capability-adoption";
import { TargetYearChart } from "@/components/target-year-chart";
import { GroupAnalysis } from "@/components/group-analysis";
import { WhatsAhead } from "@/components/whats-ahead";
import { ModeComparison } from "@/components/mode-comparison";
import { JsonLd } from "@/components/json-ld";
import { Eyebrow, Badge } from "@/components/ui";

const headline = "Was Ray Kurzweil wrong?";
const balanced = summarize(predictions, AS_OF);
const description = `Of ${balanced.eligible} Ray Kurzweil forecasts due by ${AS_OF_LABEL}, ${balanced.onTime} came true on time and ${balanced.realized - balanced.onTime} later under our Balanced reading. Compare the evidence across three readings.`;
export const metadata = pageMetadata("/", headline, description);

function splitForType(
  rows: ReturnType<typeof selectReading>[],
  type: "CAPABILITY" | "ADOPTION",
): TypeSplit {
  const stats = summarize(
    rows.filter((p) => p.claimType === type),
    AS_OF,
  );
  return {
    due: stats.eligible,
    onTime: stats.onTime,
    realized: stats.realized,
  };
}

export default function Overview() {
  const stats = balanced;
  const names = categories.map((c) => c.name);
  const views = Object.fromEntries(
    READINGS.map((r) => [r, categoryResults(predictions, names, AS_OF, r)]),
  ) as Record<Reading, CategoryResult[]>;

  const summaries = Object.fromEntries(
    READINGS.map((r) => {
      const s = summarize(
        predictions.map((p) => selectReading(p, r)),
        AS_OF,
      );
      return [
        r,
        {
          due: s.eligible,
          counts: Object.fromEntries(
            OUTCOME_ORDER.map((v) => [v, s.eligibleBreakdown[v]]),
          ) as Record<ScoredOutcome, number>,
          onTime: s.onTime,
          realized: s.realized,
        },
      ];
    }),
  ) as Record<Reading, SnapshotCounts>;

  const capabilitySplits = Object.fromEntries(
    READINGS.map((r) => {
      const rows = predictions.map((p) => selectReading(p, r));
      const capability = splitForType(rows, "CAPABILITY");
      const adoption = splitForType(rows, "ADOPTION");
      return [
        r,
        {
          capability,
          adoption,
          otherDue: summaries[r].due - capability.due - adoption.due,
        },
      ];
    }),
  ) as CapabilitySplitViews;

  const upcomingBets: UpcomingBet[] = predictions
    .filter((p) => p.release?.assessment.at_deadline === "NOT_DUE")
    .map((p) => ({
      id: p.id,
      year: p.deadline.year ?? 2045,
      claim: claim(p),
      category: p.category,
      progress: (p.release?.assessment.at_review === "FULFILLED"
        ? "FULFILLED"
        : p.release?.assessment.at_review === "PARTLY_FULFILLED"
          ? "PARTLY_FULFILLED"
          : "NOT_FULFILLED") as UpcomingBet["progress"],
    }))
    .sort((a, b) => a.year - b.year || a.id.localeCompare(b.id));

  const upcomingRange = `${upcomingBets[0].year}–${upcomingBets.at(-1)!.year}`;
  const undated = predictions.filter(
    (p) => p.release?.assessment.at_deadline === "UNDATED",
  ).length;

  const examples = [
    {
      id: "K009",
      title: "Wireless peripherals",
      note: "Kurzweil expected wireless links to displace peripheral cables by 2009. That year, Apple began shipping every new iMac with a wireless keyboard and mouse. This shows a shift in one desktop line. Other peripherals still relied on cables.",
      sourceId: "E09",
      sourceLabel: "Apple’s 2009 iMac announcement",
    },
    {
      id: "K033",
      title: "Brain-scale supercomputing",
      note: "Kurzweil expected a supercomputer to reach about 20 quadrillion calculations per second by 2009. We use sustained LINPACK performance as a proxy. Tianhe-2 reached 33.86 petaflops on that benchmark in June 2013.",
      sourceId: "O20",
      sourceLabel: "TOP500’s June 2013 results",
    },
    {
      id: "K080",
      title: "Household robots",
      note: "Kurzweil expected reliable household robots to be ubiquitous by 2019. More than 23.2 million personal and domestic robots sold that year, including toys. Annual sales leave open how many homes used robots for chores.",
      sourceId: "N21",
      sourceLabel: "World Robotics 2020 sales figures",
    },
  ];

  return (
    <div className="container publication-page">
      <JsonLd
        path="/"
        name={headline}
        description={description}
        dateModified={AS_OF}
      />
      <StoryComparisonProvider views={views}>
        <CapabilityAdoption
          splits={capabilitySplits}
          summaries={summaries}
          collected={stats.collected}
          asOfLabel={REVIEW_LABEL}
        />
        <StorySnapshot
          summaries={summaries}
          upcomingCount={upcomingBets.length}
          upcomingRange={upcomingRange}
          undatedCount={undated}
        />
        <section id="by-field" className="story-section">
          <div className="story-section-heading">
            <Eyebrow>THE DATA</Eyebrow>
            <h2>How the fields compare</h2>
            <p>
              Each square represents one forecast whose deadline has passed.
              Compare the counts as well as the percentages. A single result can
              move a small field substantially.
            </p>
          </div>
          <CategoryExplorer />
          <details className="editorial-disclosure">
            <summary>How the fields are defined</summary>
            <div className="taxonomy-definitions">
              {categories.map((c) => (
                <div key={c.name}>
                  <h3>{c.name}</h3>
                  <p>{c.rule}</p>
                </div>
              ))}
            </div>
          </details>
        </section>
        <TargetYearChart asOfLabel={REVIEW_LABEL} />
        <details
          id="more-breakdowns"
          className="editorial-disclosure story-breakdowns"
        >
          <summary>Compare by prediction type or decade</summary>
          <GroupAnalysis views={breakdownViews(predictions, AS_OF, names)} />
        </details>
      </StoryComparisonProvider>
      <WhatsAhead bets={upcomingBets} upcomingRange={upcomingRange} />
      <div className="explanation-area" id="about-the-judgments">
        <div className="explanation-divider">
          <span>Judgments & sources</span>
          <a href="#by-field">Back to the data ↑</a>
        </div>
        <section className="story-section">
          <div className="story-section-heading">
            <h2>What counts as a hit?</h2>
            <p>
              A working product can satisfy a forecast about capability. A
              forecast about adoption needs evidence of how many people used it.
              A wireless keyboard, for example, could go on sale years before
              most buyers chose one.
            </p>
            <p id="finding-k023">
              The{" "}
              <EvidenceLink predictionId="K023">
                2029 Turing-test wager
              </EvidenceLink>{" "}
              was pending at the {AUDIT_LABEL} audit. The scorecard applies the
              wager’s rules for a text-only test with human judges.{" "}
              <a href="https://longbets.org/1/">Read the agreement</a>.
            </p>
            <p>
              The examples below use the Balanced reading from the {AUDIT_LABEL}{" "}
              audit.
            </p>
          </div>
          <div className="editorial-examples">
            {examples.map((example) => {
              const p = predictions.find((p) => p.id === example.id)!;
              const url = evidenceSources.find(
                (s) => s.id === example.sourceId,
              )!.url;
              return (
                <article key={p.id} id={`finding-${p.id.toLowerCase()}`}>
                  <div className="example-meta">
                    <Badge verdict={verdict(p, AS_OF)} />
                    <span>Target {p.deadline.year}</span>
                  </div>
                  <h3>
                    <EvidenceLink predictionId={p.id}>
                      {example.title}
                    </EvidenceLink>
                  </h3>
                  <p>
                    {example.note} <a href={url}>{example.sourceLabel}</a>.
                  </p>
                  <EvidenceLink className="text-link" predictionId={p.id}>
                    Read the evidence <ArrowRight size={14} />
                  </EvidenceLink>
                </article>
              );
            })}
          </div>
          <details className="editorial-disclosure reading-sensitivity">
            <summary>How much do the readings change the score?</summary>
            <ModeComparison records={predictions} asOf={AS_OF} />
          </details>
        </section>
        <section className="story-section scope-section">
          <div>
            <h2>Check our work</h2>
            <p>
              Open any prediction to see our paraphrase, the scoring criteria
              and the evidence. Where we could check the wording, a short
              excerpt shows which words shaped the judgment.
            </p>
            <Link
              prefetch={false}
              className="button button-primary"
              href="/predictions/"
            >
              Explore all {stats.collected} predictions <ArrowRight size={17} />
            </Link>
          </div>
          <div className="scope-notes">
            <h3>About this collection</h3>
            <p>
              These {stats.collected} records span {stats.eligible} past-due
              forecasts, {upcomingBets.length} upcoming bets, and {undated}{" "}
              undated claims. After the {AUDIT_LABEL} audit, we revisited only{" "}
              <EvidenceLink predictionId="K036">K036</EvidenceLink> on{" "}
              {AS_OF_LABEL}. Duplicate restatements count once. Decade-by-decade
              progressions stay separate. The collection covers only a selection
              of Kurzweil’s forecasts.
            </p>
            <p>
              Read the full scoring rules and caveats in{" "}
              <Link prefetch={false} href="/methodology/">
                Methodology
              </Link>
              , or find the source catalog, earlier assessments and all{" "}
              {originalIntake.length} original intake records on{" "}
              <Link prefetch={false} href="/sources/">
                Sources & downloads
              </Link>
              .
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
