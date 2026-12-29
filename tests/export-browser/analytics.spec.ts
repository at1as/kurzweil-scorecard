import deployment from "../../config/public-site.json";
import {
  test,
  expect,
  type Page,
  type APIRequestContext,
} from "@playwright/test";


const { origin: ORIGIN, basePath: BASE } = deployment;
const BLOG = `${ORIGIN}/blog/`;
const publicUrl = `${ORIGIN}${BASE}/?q=private-search#private-fragment`;

// Intercept the tag and both destinations. A test-side spy can retain events
// across full page navigations without loading Google or the real blog.
async function openPublicScorecard(page: Page, request: APIRequestContext) {
  const tagRequests: string[] = [];
  await page.route(`${ORIGIN}/**`, async (route) => {
    const url = new URL(route.request().url());
    const response = await request.get(
      `http://127.0.0.1:4101${url.pathname}${url.search}`,
    );
    await route.fulfill({ response });
  });
  await page.route(BLOG, (route) =>
    route.fulfill({
      contentType: "text/html",
      body: "<p>Mock destination</p>",
    }),
  );
  await page.route(`${ORIGIN}/`, (route) =>
    route.fulfill({
      contentType: "text/html",
      body: "<p>Mock destination</p>",
    }),
  );
  await page.route("https://www.googletagmanager.com/**", async (route) => {
    tagRequests.push(route.request().url());
    await route.fulfill({
      contentType: "application/javascript",
      body: "/* collection disabled in tests */",
    });
  });
  await page.goto(publicUrl);
  await expect.poll(() => tagRequests.length).toBe(1);
  const commands = () =>
    page.evaluate(() =>
      Array.from(
        (window as Window & { dataLayer?: ArrayLike<unknown>[] }).dataLayer ??
          [],
        (entry) => Array.from(entry),
      ),
    );
  return { commands, tagRequests };
}

test("public analytics initializes once without adding search or fragment text to explicit commands", async ({
  page,
  request,
}) => {
  const { commands, tagRequests } = await openPublicScorecard(page, request);
  const initial = await commands();
  const config = initial.find((entry) => entry[0] === "config")!;
  expect(config[1]).toBe("G-Q5N6H3PVG2");
  expect(config[2]).toMatchObject({
    allow_google_signals: false,
    allow_enhanced_conversions: false,
  });
  // Fixed URL overrides break native Enhanced Measurement navigation attribution.
  expect(config[2]).not.toHaveProperty("page_location");
  expect(config[2]).not.toHaveProperty("send_page_view", false);
  expect(JSON.stringify(initial)).not.toContain("private-search");
  expect(JSON.stringify(initial)).not.toContain("private-fragment");
  await page
    .getByRole("button", {
      name: "Computing hardware predictions",
      exact: true,
    })
    .click();
  await page
    .locator(".category-expanded:visible")
    .getByRole("link", { name: /K002/ })
    .click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  const after = await commands();
  expect(after.filter((entry) => entry[0] === "config")).toHaveLength(1);
  expect(after.filter((entry) => entry[0] === "event")).toEqual([]);
  expect(JSON.stringify(after)).not.toMatch(/private-search|private-fragment/);
  expect(tagRequests).toHaveLength(1);
  await page
    .getByRole("link", { name: "Methodology", exact: true })
    .first()
    .click();
  await expect(page).toHaveURL(`${ORIGIN}${BASE}/methodology/`);
  // Enhanced Measurement owns history events; our app adds no competing manual ones.
  expect((await commands()).filter((entry) => entry[0] === "event")).toEqual(
    [],
  );
});

test("blog links record their placement exactly once and still navigate", async ({
  page,
  request,
}) => {
  const events: unknown[][] = [];
  await page.exposeFunction("gtag", (...args: unknown[]) => {
    if (args[0] === "event") events.push(args);
  });
  const { tagRequests } = await openPublicScorecard(page, request);
  const header = page.getByRole("link", {
    name: "More from Jason",
    exact: true,
  });
  const footer = page.getByRole("link", { name: "Read my blog", exact: true });
  const headerEvent = [
    "event",
    "kurzweil_blog_click",
    {
      link_placement: "header",
      link_text: "More from Jason",
      link_url: BLOG,
    },
  ];
  const footerEvent = [
    "event",
    "kurzweil_blog_click",
    {
      link_placement: "footer",
      link_text: "Read my blog",
      link_url: BLOG,
    },
  ];

  await header.click();
  await expect(page).toHaveURL(BLOG);
  expect(events).toEqual([headerEvent]);

  await page.goto(publicUrl);
  await expect.poll(() => tagRequests.length).toBe(2);
  await footer.press("Enter");
  await expect(page).toHaveURL(BLOG);
  expect(events).toEqual([headerEvent, footerEvent]);

  await page.goto(publicUrl);
  await expect.poll(() => tagRequests.length).toBe(3);
  await header.dispatchEvent("auxclick", { button: 1 });
  await footer.dispatchEvent("auxclick", { button: 2 });
  await page.getByRole("link", { name: "Jason Willems", exact: true }).click();
  await expect(page).toHaveURL(`${ORIGIN}/`);
  expect(events).toEqual([headerEvent, footerEvent, headerEvent]);
});

test("local exports do not load analytics or report blog clicks", async ({
  page,
}) => {
  const external: string[] = [];
  page.on("request", (req) => {
    if (/google/.test(req.url())) external.push(req.url());
  });
  await page.goto(`${BASE}/`);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(await page.locator('script[src*="googletagmanager"]').count()).toBe(0);
  await page.route(BLOG, (route) =>
    route.fulfill({
      contentType: "text/html",
      body: "<p>Mock destination</p>",
    }),
  );
  const calls: unknown[][] = [];
  await page.exposeFunction("gtag", (...args: unknown[]) => calls.push(args));
  await page
    .getByRole("link", { name: "More from Jason", exact: true })
    .click();
  await expect(page).toHaveURL(BLOG);
  await page.goto(`${BASE}/`);
  await page.getByRole("link", { name: "Read my blog", exact: true }).click();
  await expect(page).toHaveURL(BLOG);
  expect(calls).toEqual([]);
  expect(external).toEqual([]);
});
