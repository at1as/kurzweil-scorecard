"""Build the targeted v0.6 evidence release from immutable v0.5. No network or clock inputs."""
from collections import Counter
from copy import deepcopy
import csv
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OLD = ROOT / "kurzweil_verification_v0_5_package"
OUT = ROOT / "kurzweil_verification_v0_6_package"
CHECKED = "2027-01-02"
MODES = ("strict", "reference", "broader")


def read(name):
    return json.loads((OLD / (name + ".v0.5.json")).read_text("utf-8"))


def write(name, obj):
    (OUT / name).write_text(json.dumps(obj, indent=2, ensure_ascii=False) + "\n", "utf-8")


def entry(path):
    data = path.read_bytes()
    return {"name": path.name, "bytes": len(data), "sha256": hashlib.sha256(data).hexdigest()}


for item in json.loads((OLD / "MANIFEST.json").read_text("utf-8"))["files"]:
    if entry(OLD / item["name"]) != item:
        raise ValueError("Changed v0.5 input: " + item["name"])

release = read("predictions.canonical")
snapshot = dict(as_of=CHECKED, full_audit_as_of=release["as_of"], updated_ids=["K036"])
release.update(snapshot, schema_version="0.6", supersedes="0.5", source_registry="sources.v0.6.json",
               legacy_map="legacy-reconciliation.v0.6.json", metrics_file="metrics.v0.6.json")
records = {r["id"]: r for r in release["records"]}
r = records["K036"]
prior = deepcopy(r)
reason = ("The mid-2020s window closed on December 31, 2026. Lu et al. showed limited functional "
          "results and Feng et al. demonstrated simulation at human brain scale. Neither study "
          "established integrated function across all major regions. The criteria and deadline are unchanged.")
r["revision_history"].append(dict(from_version="0.5", previous_assessment=prior["assessment"],
                                  change_reason=reason))
r["prediction_sources"][0]["locator"] = "Question 7 (forecast) and question 8 (context), 2005 dialogue"
r["target"]["interpretation"] = (
    "Kurzweil said mid-2020s. We use December 31, 2026, the end of the 2024–2026 window, "
    "for all three readings. This follows the same rule as early 2030s on K037 and K043.")
r["date_uncertainty_affects_verdict"] = False
r["timing"]["label"] = "Full realization unestablished"
r["population_scope"] = "All major regions of the human brain and their interactions."
r["limitations"] = (
    "In question 8 Kurzweil connects the models to understanding how the brain works. "
    "He gives no performance threshold. We require evidence of integrated function across regions "
    "without requiring a cell-by-cell replica or a human-level AI.")
r["open_questions"] = [
    "Can the models predict how all major regions work together on tasks beyond the data used to fit them?"
]

registry = read("sources")
registry.update(snapshot)
registry["sources"].extend([
    dict(id="E27", title="Lu et al. · Simulation and assimilation of the digital human brain",
         url="https://doi.org/10.1038/s43588-024-00731-3", kind="PRIMARY_PAPER",
         publication_date="2024-12-19", checked_as_of=CHECKED, access_method="FULL_TEXT_CHECKED",
         access_note="Nature Computational Science 4, 890–898. Full text: "
                     "https://www.oxcns.org/papers/691%20Lu%20et%20al%202024%20Simulation%20and%20"
                     "assimilation%20of%20the%20digital%20human%20brain.pdf",
         provenance_note="The team fitted a 200-million-neuron model to resting-state fMRI signals (BOLD). "
                         "They sampled the 86-billion-neuron network with 47.8 trillion synapses from the "
                         "same structure and drew conductances from fitted distributions. In 30 trials, "
                         "the model helped predict one participant’s picture ratings from visual input "
                         "derived from brain scans. Task results varied across regions."),
    dict(id="E28", title="Feng et al. · CerebroSim: Scalable Whole-Brain Simulator at "
                         "100-Trillion-Synapse Scale on the LineShine Supercomputer (preprint)",
         url="https://arxiv.org/html/2609.27482v1", kind="PREPRINT",
         publication_date="2026-09-23", checked_as_of=CHECKED, access_method="FULL_TEXT_CHECKED",
         access_note="arXiv:2609.27482v1, September 23, 2026. Preprint.",
         provenance_note="CerebroSim simulated 86 billion neurons and 100 trillion synapses. "
                         "The authors inferred connection probabilities from imaging, used simplified "
                         "leaky integrate-and-fire neurons and sampled fixed weights. The model omits "
                         "synaptic plasticity. The firing comparison covers four somatosensory voxels.")
])
r["evidence"].extend([
    dict(source_id="E27", locator="pp. 892–894, Fig. 2 and Discussion", role="OUTCOME_EVIDENCE"),
    dict(source_id="E28", locator="Abstract, §V-B and Fig. 7", role="OUTCOME_EVIDENCE"),
])

progress = ("By the end of 2026, Lu’s team had matched resting-state signals and predicted some "
            "variation in one person’s picture ratings. Feng’s preprint reported a simulation "
            "with 86 billion neurons and 100 trillion synapses.")
limits = {
    "strict": "Those results show some functional progress. Neither study shows how all major regions "
              "work together to produce human cognition.",
    "reference": "In question 8, Kurzweil links effective models to understanding how the brain works. "
                 "These results show functional progress but leave many regional functions and their "
                 "interactions untested.",
    "broader": "Even accepting simplified neurons and estimated wiring, the tests cover too few "
               "functions to show that all major regions work together effectively.",
}
for mode, view in r["interpretations"].items():
    view.update(verdict="PARTIAL", at_deadline="PARTLY_FULFILLED", at_review="PARTLY_FULFILLED",
                eligible_for_deadline_metrics=True, rationale=progress + " " + limits[mode],
                at_deadline_rationale=progress, at_review_rationale=limits[mode])
    view["evidence_source_ids"].extend(["E27", "E28"])
reference = r["interpretations"]["reference"]
r["assessment"].update({field: reference[field] for field in (
    "verdict", "at_deadline", "at_review", "eligible_for_deadline_metrics",
    "rationale", "at_deadline_rationale", "at_review_rationale")})
r["assessment"].update(as_of=CHECKED, withheld_reason=None, verdict_qualifier=None)

legacy = read("legacy-reconciliation")
legacy.update(snapshot)
for item in legacy["mapping"]:
    item["canonical_version"] = "0.6"
    if "K036" not in item["canonical_ids"]:
        continue
    item["as_of"] = CHECKED
    conditional = item["conditional_outcome"]
    for outcome in item["canonical_outcomes"] + conditional["component_assessments"]:
        if outcome.get("id") == "K036":
            outcome.update({key: reference[key] for key in ("verdict", "at_deadline", "at_review")})
    if item["legacy_id"] == "EXE-026":
        # The quarantined compound retains its own 2039 horizon and never scores.
        conditional["component_assessments"][0]["deadline"] = r["target"]["deadline_year"]
        conditional["rationale"] = ("The brain-model component follows K036’s 2026 window endpoint "
                                    "and remains partial. The truncated life-extension claim is "
                                    "unspecified and remains outside the score.")
        conditional["evidence_source_ids"].extend(["E27", "E28"])

coverage = read("source-coverage")
coverage.update(snapshot, scope="K036 only. Earlier coverage is carried forward from v0.5.")
for source in coverage["covered_sources"]:
    if source["source_id"] == "P04":
        source["note"] = ("Rechecked questions 7–8 for K036 on " + CHECKED + ". The dialogue dates "
                          "to 2005. The archive posted it in 2011.")


def totals(rows, mode):
    due = {r["id"]: r["interpretations"][mode] for r in rows
           if r["interpretations"][mode]["eligible_for_deadline_metrics"]}
    n = len(due)
    counts = Counter(v["verdict"] for v in due.values())
    on = [k for k, v in due.items() if v["at_deadline"] == "FULFILLED"]
    full = [k for k, v in due.items() if v["at_review"] == "FULFILLED"]
    return dict(n=n, counts={v: counts[v] for v in ("CORRECT", "LATE", "PARTIAL", "WRONG", "PENDING")},
                on_time=len(on), fully_realized_by_review=len(full),
                on_time_rate=len(on) / n if n else None, realization_rate=len(full) / n if n else None,
                eligible_ids=list(due), on_time_ids=on, fully_realized_ids=full)


metrics = read("metrics")
metrics.update(snapshot)
metrics["all_record_verdicts"] = Counter(r["assessment"]["verdict"] for r in records.values())
for mode in MODES:
    metrics["views"][mode] = totals(records.values(), mode)
    metrics["common_cohort_excluding_deadline_boundary"][mode] = totals(
        [r for r in records.values() if all(v["eligible_for_deadline_metrics"] for v in r["interpretations"].values())], mode)
    for name, group in metrics["by_category"].items():
        group[mode] = totals([r for r in records.values() if r["primary_category"] == name], mode)
metrics["comparability_notes"][0] = (
    f"All readings share {metrics['views']['reference']['n']} due forecasts. "
    "Only K036 was reassessed after the October 15, 2026 audit.")

OUT.mkdir(exist_ok=True)
files = []
for name, value in [("predictions.canonical", release), ("sources", registry), ("metrics", metrics),
                    ("legacy-reconciliation", legacy), ("source-coverage", coverage)]:
    filename = name + ".v0.6.json"
    write(filename, value)
    files.append(filename)
files.extend(["changes.v0.6.csv", "validate_v06.py"])
with (OUT / "changes.v0.6.csv").open("w", newline="", encoding="utf-8") as f:
    writer = csv.writer(f, lineterminator="\n")
    writer.writerow(["record_id", "action"] + [f"{v}_{mode}" for v in ("v05", "v06") for mode in MODES] + ["reason"])
    for key, current in records.items():
        changed = key == "K036"
        before = prior if changed else current
        scores = [row["interpretations"][mode]["verdict"] for row in (before, current) for mode in MODES]
        writer.writerow([key, "VERDICT_CHANGED" if changed else "CARRIED_FORWARD", *scores,
                         reason if changed else "Outside the K036 review. Assessment retained."])

manifest = json.loads((OLD / "MANIFEST.json").read_text("utf-8"))
manifest.update(snapshot, release="0.6", files=[entry(OUT / file) for file in sorted(files)])
write("MANIFEST.json", manifest)
