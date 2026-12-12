"""Rebuild the v0.5 editorial release from the immutable v0.4 package.

Run with Python 3 from any directory. Nothing is fetched. The decisions and
citations below are editorial inputs to this release.
The outcome cutoff and all cohort assignments are inherited from v0.4.
"""
from collections import Counter
from copy import deepcopy
import csv
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OLD = ROOT / "kurzweil_verification_v0_4_package"
OUT = ROOT / "kurzweil_verification_v0_5_package"
CHECKED = "2026-12-12"
MODES = ("strict", "reference", "broader")


def read(name):
    return json.loads((OLD / (name + ".v0.4.json")).read_text("utf-8"))


def write(name, obj):
    (OUT / name).write_text(json.dumps(obj, indent=2, ensure_ascii=False) + "\n", "utf-8")


def entry(path):
    data = path.read_bytes()
    return {"name": path.name, "bytes": len(data), "sha256": hashlib.sha256(data).hexdigest()}


for item in json.loads((OLD / "MANIFEST.json").read_text("utf-8"))["files"]:
    if entry(OLD / item["name"]) != item:
        raise ValueError("Changed v0.4 input: " + item["name"])

release = read("predictions.canonical")
release.update(schema_version="0.5", supersedes="0.4", source_registry="sources.v0.5.json",
               legacy_map="legacy-reconciliation.v0.5.json", metrics_file="metrics.v0.5.json")
records = {r["id"]: r for r in release["records"]}
previous = deepcopy(records)
registry = read("sources")
sources = {s["id"]: s for s in registry["sources"]}
audit = {}


def source(key, title, date, url, note, kind="PRIMARY_RESEARCH_OR_OFFICIAL"):
    if key in sources:
        raise ValueError(key)
    row = dict(id=key, title=title, url=url, kind=kind, publication_date=date,
               checked_as_of=CHECKED, provenance_note=note,
               access_method="WEB_TEXT_OR_INDEXED_EXTRACT_CHECKED",
               access_note="Reviewed for v0.5. The outcome cutoff remains October 15, 2026.")
    sources[key] = row
    registry["sources"].append(row)


sources["P02"].update(
    title="The Age of Spiritual Machines — Ray Kurzweil (Penguin Books, 2000)",
    publication_date="2000", checked_as_of=CHECKED, access_method="ELECTRONIC_EDITION_CHECKED",
    provenance_note="Originally published by Viking in 1999. The Internet Archive link catalogs the 2000 Penguin edition. Chapter and section references follow a separate Penguin electronic text. Paragraph numbers count nonempty text blocks beneath each heading, including numbered items.",
    access_note="The linked scan is restricted. The text used for this review identifies the 2000 Penguin edition on its copyright page. First-printing page numbers remain unverified.")
source("P08", "The Age of Intelligent Machines — chapter 10, Visions", "1990",
       "https://web.archive.org/web/20060116135242/http://www.kurzweilai.net/articles/art0302.html?printable=1",
       "An archived KurzweilAI reproduction of the chapter places a computer world champion by the end of the century. The 1998 reference comes from the later retrospective.", "AUTHOR_ARCHIVE_REPRINT")
source("P09", "The Age of Spiritual Machines — publisher’s chapter summaries", "2000",
       "https://penguinrandomhousehighereducation.com/book/?isbn=9780140282023",
       "The publisher’s summary of chapter 10 gives $1,000. The body of the Penguin text and its second chapter note use $4,000.", "PUBLISHER_SYNOPSIS")
source("P10", "The Coming Merging of Mind and Machine — Ray Kurzweil", "1999-09",
       "https://www.thekurzweillibrary.com/the-coming-merging-of-mind-and-machine",
       "Kurzweil’s 1999 article explicitly gives $1,000 for 2019. This is a distinct rendering of the book forecast.", "AUTHOR_ARCHIVE_REPRINT")

source("E01", "Whitney Museum — Data Dynamics", "2001-03-22",
       "https://whitney.org/exhibitions/data-dynamics",
       "The museum exhibited Internet art in its online gallery and as installations in March 2001.")
source("E02", "SFMOMA — 010101, Art in Technological Times", "2001-03-03",
       "https://www.sfmoma.org/exhibition/010101/",
       "A second museum exhibition combining physical galleries and online art in 2001. The count of participating artists includes all media.")
source("E03", "MIT and London team report first transatlantic touch", "2002-10-28",
       "https://news.mit.edu/2002/touchlab3",
       "MIT and University College London linked force-feedback devices. Each participant could feel the other’s manipulation of a shared virtual object.")
source("E04", "Apple introduces a wearable iPod nano with a touch display", "2010-09-01",
       "https://www.apple.com/newsroom/2010/09/01Apple-Reinvents-iPod-nano-With-Multi-Touch-Interface/",
       "The redesigned nano combined a clip, touch interface and pedometer. Its capabilities were narrower than those of a general-purpose computer.")
source("E05", "Apple — iPod nano, sixth generation specifications", None,
       "https://support.apple.com/en-us/112432",
       "The 2010 generation has a 1.54-inch display with 240 × 240 pixels at 220 pixels per inch. The specifications page itself is undated.")
source("E06", "FDA — De Novo classification request for ECG App, DEN180044", "2018",
       "https://www.accessdata.fda.gov/cdrh_docs/reviews/DEN180044.pdf",
       "The device description and intended use distinguish rhythm classification and informational ECG data from making a diagnosis.")
source("E07", "Pew Research Center — Gadget ownership and wireless connectivity", "2010-02-03",
       "https://www.pewresearch.org/internet/2010/02/03/part-2-gadget-ownership-and-wireless-connectivity/",
       "In September 2009, 3% of US adults reported owning an e-book reader. Ownership is an imperfect proxy for reading habits.")
source("E08", "Pew Research Center — The state of e-book reading", "2012-04-04",
       "https://www.pewresearch.org/internet/2012/04/04/part-4-the-state-of-e-book-reading/",
       "US respondents reported reading books, news and magazines on portable devices. The study covers multiple types of screens.")
source("E09", "Apple introduces the October 2009 iMac line", "2009-10-20",
       "https://www.apple.com/newsroom/2009/10/20Apple-Unveils-New-iMac-With-21-5-and-27-inch-Displays/",
       "Wireless keyboards and mice shipped as standard equipment throughout this desktop line. This is one manufacturer’s product range.")
source("E10", "Microsoft Research introduces Songsmith for novice musicians", "2009-01-08",
       "https://news.microsoft.com/source/2009/01/08/microsoft-research-helps-novice-musicians-discover-their-inner-songwriters/",
       "Software automatically generated musical accompaniment to a user’s singing. No prior instrumental training was required.")
source("E11", "iFixit — iPhone 3G and 3GS vibrator", None,
       "https://www.ifixit.com/products/iphone-3g-and-3gs-vibrator",
       "A replacement part listing confirms the presence of an internal vibration motor in two early iPhone models.", "PARTS_CATALOG")
source("E12", "iFixit — iPhone 16 Pro vibrator", None,
       "https://www.ifixit.com/products/iphone-16-pro-vibrator",
       "The listed internal part is a linear oscillator motor for haptic feedback. This is a later device example.", "PARTS_CATALOG")
source("E13", "Office of the National Coordinator for Health IT — US hospital information exchange in 2023", "2024-05",
       "https://healthit.gov/wp-content/uploads/2024/05/Interoperable-Exchange-of-Patient-Health-Information-Among-U.S.-Hospitals-2023.pdf#page=6",
       "Figure 4 reports that 71% of hospitals routinely had electronic access to needed outside information at the point of care. It measures access to selected information, not duration of coverage.")
source("E14", "Google Translate — one billion installs, one billion stories", "2021-04-28",
       "https://blog.google/products-and-platforms/products/translate/one-billion-installs/",
       "Google documents the evolution and examples of conversation mode. The billion-install figure covers the entire app across many translation modes.")
source("E15", "Pew Research Center — Video calling during the pandemic", "2021-09-01",
       "https://www.pewresearch.org/internet/2021/09/01/how-the-internet-and-technology-shaped-americans-personal-experiences-amid-covid-19/",
       "In the US survey 20% reported daily or more frequent video calls and a further 30% at least weekly. The question covered devices and conferencing services generally.")
source("E16", "Apple — iPhone 12 technical specifications", None,
       "https://support.apple.com/en-us/111876",
       "The iPhone 12 supported 1080p FaceTime calls over 5G or Wi-Fi. Actual resolution can vary with conditions.")
source("E17", "Nature — Universal transcriptomic hallmarks of mammalian ageing and mortality", "2026-05-27",
       "https://www.nature.com/articles/s41586-026-10542-3",
       "The study finds predictive signatures across species and assesses human cardiovascular outcomes while identifying unresolved molecular mechanisms linking aging, interventions and mortality.")
source("E18", "Apple — App Store downloads pass two billion", "2009-09-28",
       "https://www.apple.com/newsroom/2009/09/28Apples-App-Store-Downloads-Top-Two-Billion/",
       "Apple counted more than two billion application downloads. The number combines delivery channels.")

source("E19", "Statistics Canada — Canadian Internet Use Survey, 2018", "2019-10-29",
       "https://www150.statcan.gc.ca/n1/daily-quotidien/191029/dq191029a-eng.htm",
       "The 2018 survey distinguishes smart TVs, speakers and thermostats among Canadian internet users.")
source("E20", "Trendfocus — Third-quarter 2017 NAND and SSD update", "2017-11-17",
       "https://www.storagenewsletter.com/2017/11/17/all-ssd-segments-decline-but-enterprise-pcie-in-3q17-trendfocus/",
       "The analyst report reproduced by StorageNewsletter measures capacity shipped in NAND memory. It does not cover all chips.", "INDUSTRY_RESEARCH")
source("E21", "UC Berkeley — Statistics 21 wireless technology survey, spring 2005", None,
       "https://www.stat.berkeley.edu/~stark/Grants/hp89293.htm",
       "The survey covers one course in a campus wireless initiative. The report gives the term surveyed but no publication date.")
source("E22", "Federal Reserve Bank of Boston — The 2009 Survey of Consumer Payment Choice", "2011-04",
       "https://www.bostonfed.org/-/media/Documents/Workingpapers/PDF/ppdp1101.pdf#page=74",
       "Table 21 gives payment counts and shares for a typical month. The online categories exclude payments classified as automatic.")
source("E23", "Federal Reserve Financial Services — 2026 Findings from the Diary of Consumer Payment Choice", "2026-05-11",
       "https://www.frbservices.org/wp-content/uploads/2026-diary-consumer-payments-choice.pdf#page=8",
       "Page 8 reports the share of US consumer payments made remotely since 2023. Endnote 9 includes transactions by mail and phone.")
source("E24", "Jones, Wuchty and Uzzi — Multi-University Research Teams", "2008-11-21",
       "https://www.kellogg.northwestern.edu/faculty/uzzi/ftp/081121%20Multiuniversity%20teams%20Science%20WJ.and%20Uzzi.pdf#page=2",
       "The authors track collaborations between US universities through 2005, including the distance between institutions.")
source("E25", "Van Eck, Waltman and Tijssen — Geographical distance measurements of research collaboration", "2011",
       "https://www.issi-society.org/proceedings/issi_2011/ISSI_2011_Proceedings_Vol1_21.pdf",
       "The study uses the distance between the two farthest addresses on a paper. It covers articles and reviews from 1980 to 2009.")
source("E26", "Hongo et al. — Status of computerized electrocardiography", "2006-08",
       "https://pubmed.ncbi.nlm.nih.gov/16939838/",
       "The review describes widespread availability of computer interpretations alongside ECGs and their limitations.", "RESEARCH_REVIEW")

# Each row gives a section in the Penguin electronic text and, when applicable,
# printed pages in the author's later retrospective (PDF viewer page = print + 2).
locations = {
    "K002": ("Chapter 9, The Computer Itself, ¶1", "printed p. 12"),
    "K003": ("Chapter 9, The Computer Itself, ¶1", "printed p. 12"),
    "K004": ("Chapter 9, The Computer Itself, ¶2", "printed p. 14"),
    "K005": ("Chapter 9, The Computer Itself, ¶3", "printed p. 15"),
    "K006": ("Chapter 9, The Computer Itself, ¶3", "printed p. 16"),
    "K007": ("Chapter 9, The Computer Itself, ¶4", "printed p. 17"),
    "K008": ("Chapter 9, The Computer Itself, ¶6", "printed p. 18"),
    "K009": ("Chapter 9, The Computer Itself, ¶5", "printed p. 20"),
    "K010": ("Chapter 9, The Computer Itself, ¶6", "printed p. 21"),
    "K011": ("Chapter 9, The Computer Itself, ¶7", "printed p. 22"),
    "K012": ("Chapter 9, The Computer Itself, ¶8", "printed p. 23"),
    "K013": ("Chapter 9, The Computer Itself, ¶9", "printed p. 24"),
    "K014": ("Chapter 9, The Computer Itself, ¶10", "printed p. 25"),
    "K019": ("Chapter 9, Warfare, ¶2", "printed p. 103"),
    "K020": ("Chapter 9, Warfare, ¶2", "printed p. 103"),
    "K024": ("Chapter 11, Health and Medicine, ¶2", ""),
    "K026": ("Chapter 9, Business and Economics, ¶7", "printed p. 82"),
    "K027": ("Chapter 10, Health and Medicine, ¶1", ""),
    "K028": ("Chapter 11, Health and Medicine, ¶1", ""),
    "K029": ("Chapter 10, The Computer Itself, ¶7", ""),
    "K030": ("Chapter 10, The Computer Itself, ¶2", ""),
    "K031": ("Chapter 10, Communication, ¶5", ""),
    "K032": ("Chapter 11, The Computer Itself, ¶7", ""),
    "K033": ("Chapter 9, The Computer Itself, ¶14", "printed p. 29"),
    "K034": ("Chapter 10, The Computer Itself, ¶9 and note 2", ""),
    "K035": ("Chapter 11, The Computer Itself, ¶1", ""),
    "K041": ("Chapter 10, Health and Medicine, ¶3", ""),
    "K046": ("Chapter 9, The Computer Itself, ¶1", "printed p. 13"),
    "K047": ("Chapter 10, Business and Economics, ¶4", ""),
    "K048": ("Chapter 9, Communication, ¶1", "printed p. 50"),
    "K049": ("Chapter 11, The Computer Itself, ¶6", ""),
    "K050": ("Chapter 10, The Computer Itself, ¶1", ""),
    "K051": ("Chapter 9, The Computer Itself, ¶12", "printed p. 27"),
    "K052": ("Chapter 9, The Computer Itself, ¶14", "printed p. 29"),
    "K053": ("Chapter 9, The Computer Itself, ¶14", "printed p. 30"),
    "K054": ("Chapter 9, The Computer Itself, ¶15", "printed p. 31"),
    "K055": ("Chapter 9, The Computer Itself, ¶11", "printed p. 26"),
    "K056": ("Chapter 9, Education, ¶3", "printed p. 37"),
    "K057": ("Chapter 9, Education, ¶3", "printed p. 38"),
    "K058": ("Chapter 9, Education, ¶4", "printed p. 39"),
    "K059": ("Chapter 9, Business and Economics, ¶3", "printed p. 75"),
    "K060": ("Chapter 9, Business and Economics, ¶5", "printed p. 79"),
    "K061": ("Chapter 9, Business and Economics, ¶6", "printed p. 81"),
    "K062": ("Chapter 9, Health and Medicine, ¶2", "printed p. 112"),
    "K063": ("Chapter 9, Health and Medicine, ¶3", "printed p. 113"),
    "K064": ("Chapter 9, Health and Medicine, ¶4", "printed p. 115"),
    "K065": ("Chapter 9, The Arts, ¶1", "printed p. 91"),
    "K066": ("Chapter 9, The Arts, ¶2", "printed pp. 93–94"),
    "K067": ("Chapter 9, Communication, ¶5", "printed p. 58"),
    "K068": ("Chapter 9, Communication, ¶6", "printed p. 62"),
    "K069": ("Chapter 9, Communication, ¶2", "printed pp. 51–52"),
    "K070": ("Chapter 10, The Computer Itself, ¶10", ""),
    "K071": ("Chapter 10, The Computer Itself, ¶10", ""),
    "K072": ("Chapter 10, The Computer Itself, ¶11", ""),
    "K073": ("Chapter 10, The Computer Itself, ¶12", ""),
    "K074": ("Chapter 10, The Computer Itself, ¶13", ""),
    "K075": ("Chapter 10, Communication, ¶2", ""),
    "K076": ("Chapter 10, Communication, ¶2", ""),
    "K078": ("Chapter 10, Education, ¶2", ""),
    "K079": ("Chapter 10, Education, ¶5", ""),
    "K080": ("Chapter 10, Business and Economics, ¶3", ""),
    "K081": ("Chapter 10, Business and Economics, ¶4", ""),
    "K082": ("Chapter 10, The Arts, ¶1–2", ""),
    "K083": ("Chapter 10, Health and Medicine, ¶1", ""),
    "K084": ("Chapter 10, Business and Economics, ¶2", ""),
}


def add_attribution(k, source_id, locator):
    records[k]["prediction_sources"].append(dict(
        source_id=source_id, locator=locator, role="FORECAST_ATTRIBUTION"))


for key, (location, page) in locations.items():
    r = records[key]
    # K048 spans the original 2009 forecast and the 2019 restatement.
    if key == "K048":
        location += " (2009) and Chapter 10, Communication, ¶3 (2019)"
    refs = {s["source_id"]: s for s in r["prediction_sources"]}
    if "P02" in refs:
        refs["P02"]["locator"] = location
    else:
        add_attribution(key, "P02", location)
    if page and "P01" not in refs:
        add_attribution(key, "P01", "2009 predictions, " + page)
    if key in ("K051", "K052", "K053", "K054"):
        refs["P01"]["locator"] = "2009 predictions, " + page
    r["source_verification"].update(state="PENGUIN_TEXT_CHECKED", book_text_not_independently_collated=True)
    r["publication"]["year_basis"] = "PENGUIN_COPYRIGHT_PAGE_FIRST_PUBLICATION"
    r["open_questions"] = ["Check the 1999 Viking first printing for wording variants and page numbers."]


def add_outcomes(k, locators):
    for sid, loc in locators.items():
        records[k]["evidence"].append(dict(source_id=sid, locator=loc, role="OUTCOME_EVIDENCE"))


def audit_note(k, reason, action="REVIEWED_RETAINED"):
    audit[k] = (action, reason)


def reading(criterion, deadline, review, by=None, change=None, evidence=None):
    """A fulfilled result needs a documented-by bound. Other revisions have partial progress."""
    return (criterion, deadline, review, by, change, evidence)


def revise(key, claim, reason, additions, balanced, literal=None, charitable=None, confidence="MEDIUM"):
    r = records[key]
    r["title"] = r["prediction_paraphrase"] = claim
    r["limitations"] = reason
    add_outcomes(key, additions)
    audit_note(key, reason, "REVISED_INTERPRETATION")
    year = r["target"]["deadline_year"]
    for mode, spec in zip(MODES, (literal or balanced, balanced, charitable or balanced)):
        criterion, deadline, review, by, change, evidence = spec
        v = r["interpretations"][mode]
        on_time = by is not None and by <= year
        same = spec == balanced
        v.update(criterion=criterion, at_deadline="FULFILLED" if on_time else "PARTLY_FULFILLED",
                 at_review="FULFILLED" if by else "PARTLY_FULFILLED",
                 rationale=deadline + " " + review,
                 at_deadline_rationale=deadline, at_review_rationale=review,
                 relaxed_or_changed_conditions=[change] if change else [],
                 kind="REFERENCE_READING" if same else "ALTERNATIVE_READING",
                 documented_by_year=by, verdict="CORRECT" if on_time else "LATE" if by else "PARTIAL",
                 same_as_reference=same,
                 evidence_source_ids=evidence or [e["source_id"] for e in r["evidence"]])
    ref = r["interpretations"]["reference"]
    r["success_criteria"] = ref["criterion"]
    bound = ref["documented_by_year"]
    r["timing"].update(first_full_achievement_year=None, documented_by_year=bound,
                       achievement_interval_years=None, drift_years=None, drift_range_years=None,
                       kind="DOCUMENTED_BY" if bound else "UNESTABLISHED",
                       label=f"Documented by {bound}" if bound else "Full realization unestablished at the October 2026 review")
    r["timing_confidence"] = confidence if bound else "LOW"
    r["outcome_confidence"] = dict(at_deadline=confidence, at_review=confidence)
    a = r["assessment"]
    for field in ("verdict", "at_deadline", "at_review", "rationale", "at_deadline_rationale", "at_review_rationale"):
        a[field] = ref[field]
    a.update(confidence=confidence, first_full_achievement_year=None,
             full_achievement_documented_by_year=bound, drift_years=None, drift_range_years=None,
             still_unfulfilled_as_of_review=not bound, disputed_interpretation=bool(literal or charitable))


# Keep the author’s self-assessment separate from the evidence used to award credit.
records["K065"]["evidence"] = []
revise("K065", "Screens become an established medium for visual art",
       "The first sentence allows several media of choice. The next sentence about the prevalence of intelligent art software is a separate claim, outside this score.",
       {"E01": "Data Dynamics, exhibition overview, March–June 2001.",
        "E02": "010101, exhibition overview, March–July 2001."},
       reading("Artists choose computer screens as a medium for original visual art, with recognition beyond a technical demonstration.",
               "In 2001 the Whitney showed Internet art in its online gallery and SFMOMA presented commissioned digital work in a show spanning galleries and the web.",
               "These independent exhibitions establish artistic acceptance. Other media can remain popular.", 2001))

revise("K067", "Remote touch technology begins to emerge",
       "The first sentence describes emergence. The following claim about widespread use in games and training has a different scope. The MIT test involved a virtual object rather than direct skin contact.",
       {"E03": "MIT’s October 2002 report, opening account and experiment description."},
       reading("Working systems let people feel a distant participant’s actions on a shared object through force feedback.",
               "In 2002 participants in London and Massachusetts could feel one another moving a virtual box.",
               "A working transatlantic experiment meets the emergence threshold. Consumer adoption is a separate question.", 2002),
       literal=reading("Emerging systems transmit the sensation of touching both distant objects and another person directly.",
                       "The shared box transmitted another person’s actions through an object.",
                       "This demonstrates remote force feedback. Direct person-to-person touch is a further condition.",
                       change="Distinguish feeling another user’s actions on an object from touching that user."))

revise("K046", "Computers with high-resolution displays range from tiny accessories to thin books",
       "The display condition applies across the size range. Balanced accepts a wearable clip as a small accessory and treats 220 pixels per inch as high resolution for its time. The 2010 example is a documented bound, not proof of priority.",
       {"E04": "Opening description of the September 2010 redesign.",
        "E05": "Size and weight, display and included features."},
       reading("High-resolution interfaces are sold on both tiny wearable computers and thin book-sized devices.",
               "Kindle and smartphones covered larger sizes by 2009. The clip-on shuffle lacked a screen.",
               "The wearable iPod nano combined a 1.54-inch touch display at 220 pixels per inch with software functions in 2010. We count a specialized device at the small end.", 2010),
       literal=reading("The visual interface extends to ring, pin and credit-card form factors as well as a thin book.",
                       "The cited displayless shuffle cannot demonstrate the small end in 2009.",
                       "A later 1.54-inch clip supplies a display but leaves the ring-scale interface unresolved.",
                       change="Retain the specific smallest form factors."),
       charitable=reading("Pocket-sized and thin book-sized devices illustrate the shift to compact computers with sharp displays.",
                          "Smartphones and the Kindle covered this reduced range by 2009.",
                          "This reading drops the wearable end of the range. The shuffle supplies no display evidence.", 2009,
                          "Accept a pocket device in place of a jewelry-sized display."))

revise("K013", "People routinely read books and periodicals on small paper-like displays",
       "A shipping product establishes capability. For routine use, the US survey is a proxy for reading habits. It groups different screen types and cannot isolate every publication format on electronic paper.",
       {"E07": "Gadget ownership section, September 2009 adult survey.",
        "E08": "Opening results and breakdown of e-book readers’ news and magazine consumption."},
       reading("Readable small displays become an ordinary channel for books and periodicals among a substantial readership.",
               "The Kindle launched in 2007, but only 3% of US adults owned an e-reader in September 2009.",
               "By 2012 Pew documented e-book readers also using portable screens for news and magazines. We count this established practice without requiring a majority of readers.", 2012),
       literal=reading("Books, magazines and newspapers are routinely read on small book-sized screens meeting all the specified paper-like display properties.",
                       "Electronic paper existed by 2009, with limited US ownership.",
                       "Pew found actual use across formats, but its device groups include phones and tablets. The survey cannot establish the full combination of screen properties and habits.",
                       change="Require the specified display characteristics for each publication type."),
       charitable=reading("A commercially available book-sized display makes regular reading of books and periodicals practical.",
                          "The 2007 Kindle offered an electronic-paper screen and access to books and periodicals.",
                          "The limited early installed base does not affect a capability test.", 2007,
                          "Count availability for regular use instead of a substantial readership."))

revise("K041", "Widely used wearables diagnose acute and chronic conditions and guide intervention",
       "The source specifies diagnosis across two classes of conditions. A fall is an event. A rhythm classification is one screening function. Ownership surveys cover wearables of all kinds.",
       {"E06": "FDA classification request, page 1, device description and indications for use."},
       reading("Widely used wearable monitors diagnose examples of acute and chronic conditions and provide a range of remedial guidance and interventions.",
               "Apple Watch offered rhythm classification, fall alerts and emergency calls by 2019. The FDA specifies that the ECG app was not intended to provide a diagnosis.",
               "Those alerts and responses are real progress. The survey measures use of wearables generally, leaving the full diagnostic and remedial combination unestablished."),
       literal=reading("Common monitors in watches, jewelry and clothing diagnose acute and chronic conditions and recommend or initiate remedies.",
                       "The cited watch performed limited screening and escalation.",
                       "Neither the FDA classification nor the usage survey establishes the stated functions across wearable forms.",
                       change="Retain the listed wearable forms as well as the clinical functions."),
       charitable=reading("Common wearables recognize certain risks or emergencies and offer an actionable response.",
                          "Apple Watch supported rhythm alerts, fall detection and emergency calls by 2019, when Pew found substantial use of wearables.",
                          "This gives credit for screening and escalation without claiming definitive diagnosis.", 2019,
                          "Accept targeted risk alerts and emergency escalation as functional substitutes."))

revise("K082", "Human artists typically collaborate with machine intelligence across the arts",
       "Chapter 10 separates serious attention to virtual artists from typical collaboration in human-created art. K082 retains a single record for the human collaboration forecast. The auction is evidence of a collaboration, not a measure of prevalence.",
       {},
       reading("Collaboration with machine intelligence is an ordinary part of making visual, musical and literary work.",
               "Christie’s sold a portrait made with a human collective and a generative model in 2018.",
               "That sale establishes serious attention to one visual work. It cannot establish typical working practices across artists, musicians and writers."),
       literal=reading("Human artists typically collaborate with machine intelligence in each of visual art, music and literature.",
                       "The 2018 auction documents one visual-art collaboration.",
                       "An individual sale provides no population estimate for any of the three fields.",
                       change="Require the prevalence threshold in each named art form."),
       charitable=reading("Human and machine collaboration produces a work with serious institutional recognition in at least one art form.",
                          "The 2018 Christie’s sale supplies a documented example of collaboration with public recognition.",
                          "This narrower test leaves the typical practice of artists open.", 2018,
                          "Accept institutional recognition in one field in place of typical use across fields."))

revise("K005", "Most wearable and pocket computers have no moving parts",
       "The book makes distinct claims about whole devices and electronic memory. Balanced includes internal motors but disregards external buttons. The two phone generations are examples, not a census of device designs.",
       {"E11": "Part description and model compatibility.", "E12": "Linear oscillator motor, part description."},
       reading("Most wearable and pocket computers have electronic memory and no moving internal mechanisms.",
               "Flash storage was available by 2009, but the iPhone 3G and 3GS still contained vibration motors.",
               "The iPhone 16 Pro also used a moving actuator. The storage component was achieved while these representative devices retained moving internals."),
       literal=reading("Most devices in the passage lack moving parts across the entire device, including controls.",
                       "Mechanical controls and vibration motors remained in the cited devices despite electronic memory.",
                       "Internal haptic mechanisms persisted even as flash memory displaced rotating media.",
                       change="Count external mechanical controls as well as internals."),
       charitable=reading("Personal pocket computers generally store data electronically without spinning media.",
                          "Flash-based phones and music players demonstrated the storage transition by 2009.",
                          "This treats the following sentence about memory as the defining qualification.", 2009,
                          "Limit the test to storage mechanisms."), confidence="LOW")

revise("K048", "People commonly use translating phones for many language pairs",
       "The 2009 passage describes common use. The 2019 restatement concerns availability for common pairs. App installs combine text, camera and voice modes. They cannot identify the share using live spoken translation.",
       {"E14": "November 2015 section on conversation mode and examples of use."},
       reading("Ordinary users commonly conduct two-way translated conversations on phones across many language pairs.",
               "Jibbigo offered a working but limited language pair in 2009.",
               "Google documented conversation mode and examples of use. Apple later supported live calls for selected languages. These confirm part of the claim. Neither measures routine spoken usage across pairs."),
       literal=reading("Translating calls are routinely made with integrated phone technology across many language pairs.",
                       "The early service had narrow language coverage.",
                       "Apple’s 2025 release enabled translation during calls for selected languages. Feature support alone cannot establish widespread use across language pairs.",
                       change="Retain integrated telephone calls as the interaction model."),
       charitable=reading("A practical mobile speech service supports two-way conversations across multiple languages.",
                          "Jibbigo offered limited coverage in 2009.",
                          "Google’s conversation mode made multilingual speech translation practical by 2015.", 2015,
                          "Use availability of mobile voice translation as a proxy for common use.",
                          ["O11", "O12", "N20", "E14"]), confidence="LOW")

revise("K064", "Digital patient records cover a lifetime of care",
       "The distinction is between adoption of a database and the duration of a patient’s history. The US surveys measure provider systems and exchange. They do not follow an individual across a lifetime.",
       {"E13": "ONC Data Brief 71, figure 4, outside information at the point of care."},
       reading("Electronic records ordinarily preserve a patient’s history over a lifetime, including material across changes of provider.",
               "Only a minority of US hospitals and physicians had electronic records around 2009.",
               "Electronic systems later became widespread. In 2023, 71% of hospitals routinely had needed outside information. This shows real exchange but falls short of demonstrating lifetime coverage."),
       literal=reading("A patient’s complete history remains available digitally from birth across providers.",
                       "Early adoption was limited.",
                       "The US exchange data document continued gaps in routine access to information even from current outside providers.",
                       change="Require complete coverage from birth."),
       charitable=reading("Providers commonly maintain electronic records accumulating patient histories over time.",
                          "US adoption was still low at the deadline.",
                          "By 2014 most US hospitals and just over half of physicians had adopted electronic records.", 2014,
                          "Use provider adoption as the proxy for an accumulating digital history."), confidence="LOW")

revise("K069", "Wireless phone calls routinely include high-resolution video",
       "Balanced combines survey evidence of routine video use with handset specifications. The US survey covers conferencing and personal calls on multiple device types. It cannot measure resolution in actual handset calls.",
       {"E15": "Section on video calling and conferencing during the pandemic.",
        "E16": "Video Calling section, FaceTime HD over 5G and Wi-Fi."},
       reading("High-definition calls are available on ordinary wireless phones and video calling has become routine.",
               "Voice calls and online meetings were established in 2009. The cited services did not yet combine widespread use with high-resolution handset video.",
               "The iPhone 12 supported 1080p calls. By 2021 half of US adults reported video calls or conferencing at least weekly. This is indirect evidence for routine phone use.", 2021),
       literal=reading("People routinely transmit high-resolution moving images in their wireless telephone calls.",
                       "Web conferencing in 2009 met only part of the requirement.",
                       "HD handset calls exist and many people use video. Actual resolution and frequency on phones are unmeasured in the cited survey.",
                       change="Require routine high resolution specifically in wireless phone calls."),
       charitable=reading("Live video becomes an ordinary communication option across wireless devices.",
                          "Webcam meetings existed but live mobile video was limited at the deadline.",
                          "Mobile cameras and consumer conferencing services supported everyday video communication by 2019.", 2019,
                          "Allow routine availability of usable video across devices."), confidence="LOW")

revise("K083", "Mechanisms behind aging, cancer and heart disease are largely understood",
       "The source describes a broad level of mechanistic understanding. A catalog of important pathways is real progress. This test requires neither a cure nor the ability to reverse aging.",
       {"E17": "Abstract, transcriptomic signatures and unresolved mechanisms of mortality."},
       reading("Research substantially explains how biological information processes drive aging and degenerative conditions including cancer and heart disease.",
               "The aging hallmarks framework proposed mechanisms and the Pan-Cancer Atlas mapped tumor biology by 2019. Important interactions were still unresolved.",
               "A 2026 study found predictive markers for mortality and cardiovascular outcomes while identifying unresolved mechanisms linking aging and mortality. This supports partial mechanistic understanding."),
       literal=reading("A broad causal account explains information processing across aging, cancer and heart disease.",
                       "The 2019 evidence provided candidate hallmarks and detailed molecular classifications.",
                       "Subsequent work extended the framework while leaving fundamental causal links open.",
                       change="Require the causal account across each named condition."),
       charitable=reading("Researchers identify several important molecular pathways involved in aging and cancer.",
                          "The hallmarks framework and the Pan-Cancer Atlas met this narrower test by 2019.",
                          "Later refinements leave the earlier findings intact.", 2019,
                          "Count identification of major pathways in selected conditions as substantial understanding."))


def contextualize(k, reason, additions=None):
    """Add explicit context without changing the scored conditions or dates."""
    r = records[k]
    audit_note(k, reason)
    if additions:
        add_outcomes(k, additions)
    for v in r["interpretations"].values():
        if additions:
            v["evidence_source_ids"].extend(additions)
        v["rationale"] += " " + reason
        v["at_review_rationale"] = v.get("at_review_rationale", "") + " " + reason
    r["assessment"].update({field: r["interpretations"]["reference"][field]
                             for field in ("rationale", "at_review_rationale")})


add_attribution("K001", "P08", "Chapter 10, Visions, The world chess championship")
r = records["K001"]
r["target"]["text"] = r["target"]["interpretation"] = (
    "The archived chapter says the end of the century. Kurzweil later specified 1998. "
    "The chart keeps 1998 as a disputed reference year. The match win preceded either date.")
contextualize("K001", "The archived chapter gives a broader end-of-century window than the retrospective’s 1998 estimate.")

add_attribution("K034", "P09", "Contents, chapter 10 synopsis for 2019")
add_attribution("K034", "P10", "Opening paragraph on 2019")
r = records["K034"]
r["title"] = "The price of brain-scale computing in 2019"
r["prediction_paraphrase"] = "Brain-scale computing costs $1,000 in the synopsis or $4,000 in the chapter text, in 1999 dollars"
contextualize("K034", "We score the $1,000 synopsis and 1999 article. Chapter 10 and note 2 instead give $4,000 for neural computation. The 2005 Q&A gives 10 quadrillion calculations per second in 2020. Ordinary floating-point throughput is an editorial proxy. The alternative book price is unscored.")
r["limitations"] = "Chapter 6 distinguishes specialized neural operations from general-purpose computations. Neither a numerical benchmark nor a nominal price alone establishes equivalent neural computation. A hardware comparison at the alternate price remains open."

contextualize("K008", "Apple reported two billion app downloads by September 2009. That supports actual distribution in one category. Usage across all four media and the share delivered wirelessly remain open.",
              {"E18": "Opening paragraph on cumulative September 2009 App Store downloads."})
contextualize("K009", "Every new iMac shipped with a wireless keyboard and mouse in October 2009. That is direct evidence of cable displacement on one product line. It does not measure the whole market.",
              {"E09": "Opening paragraph on bundled input devices."})
contextualize("K026", "The difference between readings is whether vehicle-based automation earns credit toward the specified road-control system.")
contextualize("K055", "Earlier camera demonstrations could move the date if reliable owner recognition is documented. The 2017 example is an upper bound.")
contextualize("K066", "In 2009 Microsoft’s Songsmith generated accompaniment for a novice singer, a direct test of automatic musical collaboration.",
              {"E10": "Launch description of automatic accompaniment and editable arrangements."})
contextualize("K076", "The passage concerns whether meetings need proximity. The reference population is an editorial choice. The evidence does not measure the share of all meetings that could move online.")

r = records["K047"]
r["title"] = r["prediction_paraphrase"] = "Automated driving covers nearly all roads and takes over on highways"
r["success_criteria"] = "Nearly all roads support automated driving, with mandatory highway automation and local safety override."
for m in ("reference", "strict"):
    r["interpretations"][m]["criterion"] = r["success_criteria"]
contextualize("K047", "Chapter 10 specifies near-universal road coverage and automatic highway control. The earlier majority-of-driving threshold was editorial. The miss stands under the chapter’s stated scope.")

contextualize("K050", "In 2018, 53% of Canadian internet users had a smart home device. TVs accounted for much of that reach. Just 9% reported a smart thermostat. This supports embedded computing at home, with large differences between devices.",
              {"E19": "Paragraph on internet-connected smart home devices, 2018 survey."})

contextualize("K051", "In Q3 2017, 3D NAND first supplied over half of NAND capacity shipped. This establishes scale in memory, while leaving the share of general-purpose processors unresolved.",
              {"E20": "Paragraph on NAND bits shipped in the third quarter of 2017."})
r = records["K051"]
r["limitations"] = "The comparison measures capacity shipped in one major chip family. The first date of widespread use across all chip types is unknown."
r["success_criteria"] = "Multilayer active circuits become common in at least one major chip family. Memory qualifies."
r["interpretations"]["reference"].update(criterion=r["success_criteria"], documented_by_year=2017)
r["timing"].update(documented_by_year=2017, kind="DOCUMENTED_BY", bound_is_editorial=False,
                   label="Documented by 2017 for NAND memory")
r["assessment"]["full_achievement_documented_by_year"] = 2017

contextualize("K057", "In spring 2005, about 39% of 240 respondents in one Berkeley statistics course reported accessing course materials over campus wireless at least weekly. The course took part in a wireless initiative, so its figures cannot establish typical student use.",
              {"E21": "Statistics 21 survey, row on campus wireless access to course materials. Weekly categories total 11.7% + 14.2% + 13.3%."})

# Distinguish counts of payments from the dollar value of retail sales.
payment_deadline = ("In the Boston Fed’s 2009 US survey, 8.5% of payments were online bills and 7.8% were other online payments. "
                    "The survey counted automatic payments separately.")
payment_review = ("In the Fed’s 2023–25 diaries, 37% of US consumer payments were remote, including mail and phone. "
                  "Neither measure establishes half of all transactions online. Business and financial markets could give different results.")
contextualize("K059", "US consumer payment counts strengthen the earlier comparison based on retail spending. The surveys use different categories and cannot establish a global share.",
              {"E22": "Table 21, printed p. 67, 2009 shares for online bills and online payments excluding bills.",
               "E23": "Location, p. 8, and endnote 9, p. 24. The remote share is an average for 2023–25."})
r = records["K059"]
r["limitations"] = "The judgment uses US consumer payments. The two surveys classify payments differently. Retail sales by value give additional context only."
r["success_criteria"] = "At least half of transactions occur online, using US consumer payment counts as a proxy."
for m in MODES:
    v = r["interpretations"][m]
    end = payment_review
    if m == "broader":
        end += " The growth in the online share of US retail spending from 3.7% in 2009 to 17.1% in Q2 2026 earns partial credit."
    else:
        v["criterion"] = r["success_criteria"]
    v.update(rationale=payment_deadline + " " + end, at_deadline_rationale=payment_deadline, at_review_rationale=end)
r["assessment"].update({field: r["interpretations"]["reference"][field]
                        for field in ("rationale", "at_deadline_rationale", "at_review_rationale")})

contextualize("K060", "The share of US science and engineering papers spanning universities quadrupled to 32.8% by 2005. Internationally, the share of papers with addresses over 1,000 km apart rose from about 6% in 1980 to 23% in 2009. These measures cover research teams only.",
              {"E24": "Science, p. 1259, discussion of Figure 1A and changes since 1975.",
               "E25": "Abstract and methods, pp. 181–183, distance between author addresses."})

contextualize("K063", "Beyond imaging, a 2006 review found computer interpretations available for nearly all US electrocardiograms. That measures availability and leaves actual reliance on the software uncertain.",
              {"E26": "Abstract, opening sentences on computer interpretation and remaining errors."})

for k, question in {
    "K003": "Check adoption of computing in clothing separately from watches and jewelry.",
    "K006": "Compare the stock of devices in use against sales of new devices.",
}.items():
    records[k]["open_questions"].append(question)
    audit_note(k, question, "EVIDENCE_FOLLOWUP")

# Preserve the prior complete assessment and link readers to the unchanged
# previous package for prior reading-specific criteria and evidence.
changes = []
for k, r in records.items():
    prior = previous[k]
    before = [prior["interpretations"][mode]["verdict"] for mode in MODES]
    after = [r["interpretations"][mode]["verdict"] for mode in MODES]
    if k in audit:
        action, reason = audit[k]
    elif k in locations:
        action, reason = "LOCATOR_UPDATED", "Checked the Penguin section for this paraphrase. Existing judgment retained."
    else:
        action, reason = "CARRIED_FORWARD", "Outside the targeted source review. Existing assessment retained."
    if r != prior:
        r["revision_history"].append(dict(from_version="0.4", previous_assessment=prior["assessment"], change_reason=reason))
    if before != after:
        action = "VERDICT_CHANGED"
    changes.append([k, action, *before, *after, reason])

legacy = read("legacy-reconciliation")
for item in legacy["mapping"]:
    item["canonical_version"] = "0.5"
    conditional = item["conditional_outcome"]
    # Only refresh explicit links to current canonical outcomes. Imported
    # conditional prose and unlinked assessments remain historical.
    for outcome in item["canonical_outcomes"] + conditional["component_assessments"]:
        if outcome.get("id") in records:
            r = records[outcome["id"]]
            outcome["title"] = r["title"]
            for key in ("verdict", "at_deadline", "at_review"):
                outcome[key] = r["assessment"][key]
    if item["legacy_id"] == "AUD-015":
        conditional["rationale"] = ("Readable electronic screens were available before the deadline, "
                                    "but print remained widely used. The narrower K013 tests routine reading on screens.")

coverage = read("source-coverage")
coverage.update(scope="Targeted rereading of forecasts attributed to 1999, with a separate check on the chess deadline.",
                new_predictions=0,
                remaining="Verify Viking print pagination. The collection is selective and does not cover all published forecasts or all 147 retrospective items.")
for c in coverage["covered_sources"]:
    if c["source_id"] == "P02":
        c.update(state="SELECTED_SECTIONS_CHECKED",
                 note="The supplied Penguin text (2000 edition) was checked for 65 forecasts attributed to 1999. The 1999 Viking print pages have not been independently verified.")
    if c["source_id"] == "P01":
        c["note"] = "Reprinted passages for all 38 forecasts due in 2009 were located. Self-assessed accuracy is separate from outcome evidence."
for sid in ("P08", "P09", "P10"):
    coverage["covered_sources"].append(dict(source_id=sid, state="SELECTED_PASSAGES_CHECKED",
                                             note=sources[sid]["provenance_note"]))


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
metrics["all_record_verdicts"] = Counter(r["assessment"]["verdict"] for r in records.values())
for mode in MODES:
    metrics["views"][mode] = totals(records.values(), mode)
    metrics["common_cohort_excluding_deadline_boundary"][mode] = totals(
        [r for r in records.values() if all(v["eligible_for_deadline_metrics"] for v in r["interpretations"].values())], mode)
    for name, group in metrics["by_category"].items():
        group[mode] = totals([r for r in records.values() if r["primary_category"] == name], mode)
metrics["attribution_guarantee"] = (
    "Editorial paraphrases. Selected Penguin sections and retrospective excerpts have been checked. "
    "The 1999 Viking print edition has not been independently collated. Original intake records do not enter the score.")
metrics["comparability_notes"].append(
    "No forecasts, deadlines or classification groups changed in v0.5. The historical new_canonical field counts new extractions in v0.3 still present in the collection.")

OUT.mkdir(exist_ok=True)
for name, value in [("predictions.canonical", release), ("sources", registry), ("metrics", metrics),
                    ("legacy-reconciliation", legacy), ("source-coverage", coverage)]:
    write(name + ".v0.5.json", value)
with (OUT / "changes.v0.5.csv").open("w", newline="", encoding="utf-8") as f:
    writer = csv.writer(f, lineterminator="\n")
    writer.writerow(["record_id", "action"] + [f"{v}_{mode}" for v in ("v04", "v05") for mode in MODES] + ["reason"])
    writer.writerows(changes)

manifest = json.loads((OLD / "MANIFEST.json").read_text("utf-8"))
manifest.update(release="0.5", files=[entry(OUT / f["name"].replace("v0.4","v0.5").replace("v04","v05"))
                                     for f in manifest["files"]])
write("MANIFEST.json", manifest)
