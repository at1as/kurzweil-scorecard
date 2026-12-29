import { describe, expect, it } from "vitest";
import { attributionFor, attributionStats } from "../src/lib/attribution";
import { predictions } from "../src/lib/data";

describe("December 2026 forecast attributions", () => {
  it("covers the curated records separately from their editorial wording", () => {
    expect(attributionStats).toEqual({ records: 81, excerpts: 79 });
    expect(predictions).toHaveLength(attributionStats.records);
    for (const { id, wordingKind } of predictions) {
      const record = attributionFor(id)!;
      expect(record, id).toBeDefined();
      expect(wordingKind).toBe("EDITORIAL_PARAPHRASE");
      if (id === "K037" || id === "K038") {
        expect(record.excerpt).toBeUndefined();
        expect(record.source).toContain("Axios");
      } else {
        expect(record.excerpt, id).toBeTruthy();
      }
    }
    for (const id of ["K015", "AUD-001", "toString"]) {
      expect(attributionFor(id)).toBeUndefined();
    }
  });

  it("locates the 1999 forecasts in the Penguin edition and links the 2009 reprints", () => {
    const book = predictions.filter(
      (p) => p.release?.publication.forecast_year === 1999,
    );
    expect(book).toHaveLength(65);
    const reprints = book.filter((p) => p.deadline.year === 2009);
    expect(reprints).toHaveLength(38);
    for (const { id, deadline } of book) {
      const record = attributionFor(id)!;
      expect(record.source).toContain("Penguin, 2000");
      const chapter =
        deadline.year === 2009 ? 9 : deadline.year === 2019 ? 10 : 11;
      expect(record.locator).toMatch(
        new RegExp(`^Chapter ${chapter}, .+, ¶[1-9]`),
      );
    }
    for (const { id } of reprints) {
      const link = attributionFor(id)!.corroboration!;
      const printed = Number(link.label.match(/p\. (\d+)$/)?.[1]);
      expect(link.url).toBe(
        `https://www.thekurzweillibrary.com/images/How-My-Predictions-Are-Faring.pdf#page=${printed + 2}`,
      );
    }
  });

  it("preserves conflicting dates, prices and qualifiers that inform the readings", () => {
    expect(attributionFor("K001")?.excerpt).toContain("end of the century");
    expect(attributionFor("K001")?.context).toContain("1998");
    expect(attributionFor("K034")?.excerpt).toContain("$4,000");
    expect(attributionFor("K034")?.context).toContain("$1,000");
    expect(attributionFor("K041")?.excerpt).toContain("acute and chronic");
    expect(attributionFor("K046")?.excerpt).toContain("high-resolution");
    expect(attributionFor("K065")?.excerpt).toBe(
      "a medium of choice for visual art",
    );
    expect(attributionFor("K067")?.excerpt).toBe(
      "Haptic technologies are emerging",
    );
  });
});
