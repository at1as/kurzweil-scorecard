import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import fs from "node:fs/promises";
import { createHash } from "node:crypto";
import deployment from "../../config/public-site.json";
const base = deployment.basePath;
test("every exported file is served intact under the configured subpath", async ({
  request,
}) => {
  const manifest = JSON.parse(
    await fs.readFile("work/public-build/export-manifest.json", "utf8"),
  );
  expect(manifest).toMatchObject({
    researchSnapshot: "2027-01-02",
    fullAuditAsOf: "2026-10-15",
    updatedIds: ["K036"],
  });
  for (const [file, hash] of Object.entries(manifest.files)) {
    const response = await request.get(`${base}/${file}`);
    expect(response.status(), file).toBe(200);
    expect(
      createHash("sha256")
        .update(await response.body())
        .digest("hex"),
      file,
    ).toBe(hash);
  }
  expect((await request.get("/predictions/")).status()).toBe(404);
});
test("Story HTML stays compact without the full research payload", async ({
  request,
}) => {
  const response = await request.get(`${base}/`);
  expect(response.status()).toBe(200);
  expect((await response.body()).byteLength).toBeLessThan(500_000);
});
test("the complete sourced index and default story can be read without JavaScript", async ({
  browser,
}) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    baseURL: "http://127.0.0.1:4101",
  });
  try {
    const page = await context.newPage();
    await page.goto(`${base}/`);
    await expect(page.locator(".comparison-table tbody tr")).toHaveCount(3);
    await expect(page.locator(".story-deck")).toContainText("Balanced");
    await expect(
      page.locator(".comparison-table tr.is-current .comparison-rate span"),
    ).toHaveText(["11/23", "4/34"]);
    for (const id of ["#capability-vs-adoption", "#state", "#by-field"]) {
      await expect(
        page.locator(id).getByRole("button", { name: "On time", exact: true }),
      ).toHaveAttribute("aria-pressed", "true");
    }
    await expect(
      page.locator("#state .snapshot-subline strong").first(),
    ).toHaveText("28% on time");
    await page.goto(`${base}/predictions/`);
    const rows = page.locator(".scorecard-table tbody tr");
    await expect(rows).toHaveCount(15);
    await expect(rows.first().locator(".row-id")).toBeVisible();
    await page.getByText("Read the full text index").click();
    await expect(page.locator("#forecast-K001")).toBeVisible();
    const articles = page.locator(".forecast-index article");
    await expect(articles).toHaveCount(81);
    const brokenLinks = await articles.evaluateAll(
      (nodes, base) =>
        nodes
          .filter((article) => {
            const id = article.id.replace(/^forecast-/, "");
            return (
              !article.querySelector(`a[href="#forecast-${id}"]`) ||
              !article.querySelector(
                `a[href="${base}/predictions/?evidence=${id}"]`,
              )
            );
          })
          .map((article) => article.id),
      base,
    );
    expect(brokenLinks).toEqual([]);
    await expect(page.locator("#forecast-K065")).toContainText(
      "a medium of choice",
    );
    await expect(page.locator("#forecast-K034")).toContainText("$4,000");
    await expect(page.locator("#forecast-K034")).toContainText("1999 article");
    await page.goto(`${base}/predictions/#forecast-K084`);
    await expect(page.locator("#forecast-K084")).toBeVisible();
  } finally {
    await context.close();
  }
});

test("original intake filters follow conditional judgments and link the cited evidence", async ({
  page,
}) => {
  await page.goto(`${base}/predictions/?view=intake&q=AUD-006`);
  const ids = page.locator(".scorecard-table tbody .row-id");
  await expect(ids).toHaveText(["AUD-006"]);
  await page
    .getByLabel("Conditional outcomes", { exact: true })
    .selectOption("LATE");
  await expect(page).toHaveURL(/verdict=LATE/);
  await page.reload();
  await expect(ids).toHaveText(["AUD-006"]);
  await expect(page.locator(".scorecard-table tbody .badge")).toContainText(
    "Late",
  );
  await ids.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Original intake · not scored");
  await expect(
    dialog.getByRole("heading", {
      name: "Sources for the conditional outcome",
    }),
  ).toBeVisible();
  await expect(dialog.locator(".evidence-source-list a")).toHaveCount(4);
  await expect(dialog).not.toContainText("No outcome sources");
  await page.keyboard.press("Escape");
  await expect(ids).toHaveText(["AUD-006"]);
  await page
    .getByLabel("Conditional outcomes", { exact: true })
    .selectOption("MISSED");
  await expect(ids).toHaveCount(0);
});

test("timing links preserve the public path, reading and field anchor", async ({
  page,
}) => {
  await page.goto(`${base}/?reading=strict&timing=realized#by-field`);
  const fields = page.locator("#by-field");
  const rates = page.locator(
    ".comparison-table tr.is-current .comparison-rate strong",
  );
  await expect(rates).toHaveText(["30%", "9%"]);
  await expect(
    fields.getByRole("button", { name: "On time + late", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await fields.getByRole("button", { name: "On time", exact: true }).click();
  await expect(page).toHaveURL(`${base}/?reading=strict#by-field`);
  await page.reload();
  await expect(rates).toHaveText(["13%", "9%"]);
  await expect(
    page
      .locator("#state")
      .getByRole("button", { name: "On time", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#state .summary-outcome")).toHaveCount(4);
});

test("author CTAs, navigation, filters, evidence and downloads work at the production path", async ({
  page,
}) => {
  const failures: string[] = [];
  page.on("pageerror", (e) => failures.push(e.message));
  page.on("response", (r) => {
    if (r.status() >= 400) failures.push(`${r.status()} ${r.url()}`);
  });
  await page.goto(`${base}/`);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    `${deployment.origin}${base}/`,
  );
  await expect(
    page.getByRole("link", { name: "More from Jason", exact: true }),
  ).toHaveAttribute("href", "https://www.jasonwillems.com/blog/");
  await expect(
    page.getByRole("link", { name: "Read my blog", exact: true }),
  ).toHaveAttribute("href", "https://www.jasonwillems.com/blog/");
  await expect(
    page.getByRole("link", { name: "The Story", exact: true }),
  ).toHaveAttribute("aria-current", "page");
  await page
    .getByRole("button", {
      name: "Computing hardware predictions",
      exact: true,
    })
    .click();
  const trigger = page
    .locator(".category-expanded:visible")
    .getByRole("link", { name: /K002/ });
  await trigger.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("heading", { level: 2 })).toContainText(
    "Portable computers",
  );
  await expect(
    dialog.getByRole("link", { name: /Full record & history/ }),
  ).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
  await page.getByRole("link", { name: "Predictions", exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`${base}/predictions/`));
  await page.getByRole("searchbox").fill("K036");
  await page
    .getByRole("group", { name: "Interpretation", exact: true })
    .getByRole("button", { name: "Literal", exact: true })
    .click();
  await expect(page.locator(".prediction-cell")).toHaveCount(1);
  expect(new URL(page.url()).pathname).toBe(`${base}/predictions/`);
  await page.locator(".prediction-cell").click();
  await expect(page.getByLabel("Evidence interpretation")).toHaveValue(
    "strict",
  );
  await expect(dialog.locator(".evidence-facts")).toContainText("2026");
  await expect(dialog.locator(".badge")).toHaveText("Partial");
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await page.reload();
  await expect(page.getByRole("searchbox")).toHaveValue("K036");
  await page.goto(`${base}/sources/`);
  const download = page.getByRole("link", { name: /Current predictions JSON/ });
  await expect(download).toHaveAttribute(
    "href",
    `${base}/data/predictions.json`,
  );
  const data = await (
    await page.request.get((await download.getAttribute("href"))!)
  ).json();
  expect(data.predictions.length).toBe(81);
  await page.goto(`${base}/categories/?reading=strict&cohort=common`);
  await expect(page).toHaveURL(
    new RegExp(`${base}/\\?reading=strict#by-field$`),
  );
  await expect(
    page
      .getByRole("group", { name: "Interpretation", exact: true })
      .getByRole("button", { name: "Literal", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  const breakdown = page.locator("#more-breakdowns");
  await breakdown.locator("summary").click();
  await expect(breakdown.locator(".analysis-controls")).toContainText(
    "65 with deadlines passed",
  );
  await breakdown.getByLabel("Group by").selectOption("category");
  const due = breakdown.getByRole("link", {
    name: "Neuroscience & human augmentation: 2 due predictions",
    exact: true,
  });
  await expect(due).toHaveAttribute(
    "href",
    new RegExp(`^${base}/predictions/`),
  );
  await due.click();
  await expect(page).toHaveURL(
    new RegExp(`${base}/predictions/.*reading=strict`),
  );
  await expect(page.locator(".results-toolbar")).toContainText(
    "2 of 81 records",
  );
  await page.goto(`${base}/predictions/?evidence=K002`);
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(
    page.getByRole("dialog").getByRole("heading", { level: 2 }),
  ).toContainText("Portable computers");
  expect((await page.request.get(`${base}/predictions/K002/`)).status()).toBe(
    404,
  );
  expect(
    (await page.request.get(`${base}/predictions/AUD-001/`)).status(),
  ).toBe(404);
  expect(
    (await page.request.get(`${base}/evidence/K002/summary.json`)).status(),
  ).toBe(200);
  expect(
    (await page.request.get(`${base}/evidence/AUD-001/summary.json`)).status(),
  ).toBe(200);
  expect(failures).toEqual([]);
});
test("export header and footer stay accessible on desktop and mobile", async ({
  page,
}) => {
  await fs.mkdir("work/screenshots", { recursive: true });
  await page.goto(`${base}/`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: "work/screenshots/export-home-desktop.png" });
  await page
    .locator(".site-footer")
    .screenshot({ path: "work/screenshots/export-footer.png" });
  const repository = page
    .getByRole("contentinfo")
    .getByRole("link", { name: "GitHub repository" });
  await expect(repository).toHaveAttribute(
    "href",
    "https://github.com/at1as/kurzweil-scorecard",
  );
  for (const width of [1440, 780, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    await expect(repository).toBeVisible();
    await expect(
      page.getByRole("link", { name: "More from Jason", exact: true }),
    ).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(results.violations).toEqual([]);
  }
  await page
    .getByRole("link", { name: "Kurzweil Scorecard home" })
    .scrollIntoViewIfNeeded();
  await page.screenshot({ path: "work/screenshots/export-home-mobile.png" });
});

test("social cards are in crawler HTML and the exported PNG is 1200 by 630", async ({
  request,
}) => {
  for (const path of ["/", "/predictions/", "/methodology/", "/sources/"]) {
    const response = await request.get(`${base}${path}`, {
      headers: { "User-Agent": "Twitterbot/1.0" },
    });
    const html = await response.text();
    expect(html).toContain('name="author" content="Jason Willems"');
    expect(html).toContain('type="application/ld+json"');
    expect(html).toContain('"@type":"BreadcrumbList"');
    if (path === "/sources/") {
      expect(html).toContain('"@type":"Dataset"');
      expect(html).toContain(
        "/data/releases/v0.6/predictions.canonical.v0.6.json",
      );
    }
    if (path !== "/") {
      expect(html).toContain("· The Kurzweil Scorecard");
    }
    expect(html).toContain('name="twitter:card" content="summary_large_image"');
    expect(html).toContain(
      `property="og:image" content="${deployment.origin}${base}/share-card.png?v=`,
    );
    expect(html).toContain(
      `name="twitter:image" content="${deployment.origin}${base}/share-card.png?v=`,
    );
  }
  const categoriesHtml = await (
    await request.get(`${base}/categories/`)
  ).text();
  expect(categoriesHtml).toContain('name="robots" content="noindex, follow"');
  const response = await request.get(`${base}/share-card.png`);
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("image/png");
  const png = await response.body();
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
});

test("the project sitemap contains only public canonical routes", async ({
  request,
}) => {
  const response = await request.get(`${base}/sitemap.xml`);
  expect(response.ok()).toBe(true);
  const urls = Array.from(
    (await response.text()).matchAll(/<loc>([^<]+)<\/loc>/g),
    (match) => match[1],
  );
  expect(urls.sort()).toEqual(
    ["/", "/methodology/", "/predictions/", "/sources/"].map(
      (path) => `${deployment.origin}${base}${path}`,
    ),
  );
});
