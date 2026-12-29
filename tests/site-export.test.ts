import { describe, expect, it } from "vitest";
import deployment from "../config/public-site.json";
import { validateBasePath } from "../scripts/lib/site-bundle";
import { sitePath } from "../src/lib/site-path";

describe("GitHub Pages project paths", () => {
  it("prefixes native links once and preserves query strings and fragments", () => {
    const base = validateBasePath(deployment.basePath);
    expect(base).toBe("/kurzweil-scorecard");
    expect(sitePath("/", base)).toBe(`${base}/`);
    expect(sitePath("/predictions/?q=K002#main", base)).toBe(
      `${base}/predictions/?q=K002#main`,
    );
    for (const suffix of ["/predictions/", "#by-field", "?reading=strict"]) {
      expect(sitePath(base + suffix, base)).toBe(base + suffix);
    }
    expect(sitePath("/predictions/", "")).toBe("/predictions/");
    expect(() => sitePath("//external.example", base)).toThrow();
  });

  it("rejects nested paths, trailing slashes and external URLs", () => {
    for (const value of [
      "/",
      "/sites/kurzweil",
      "/kurzweil-scorecard/",
      "/..",
      "https://example.com",
    ]) {
      expect(() => validateBasePath(value)).toThrow();
    }
  });
});
