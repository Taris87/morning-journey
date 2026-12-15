import { expect, test, type Page } from "@playwright/test";
import { settled } from "./settled";

function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  return errors;
}

const mobile = { viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true };

test.describe("pages render without console errors", () => {
  test.use(mobile);

  for (const [path, lang, heading] of [
    ["/de", "de", "Was ich gebaut habe."],
    ["/en", "en", "What I have built."],
  ] as const) {
    test(path, async ({ page }) => {
      const errors = collectErrors(page);
      await page.goto(path);
      await expect(page.locator("html")).toHaveAttribute("lang", lang);
      await expect(page.locator("h1:visible")).toHaveCount(1);
      await expect(page.getByRole("heading", { level: 2, name: heading })).toBeVisible();
      await expect(page.locator("footer")).toContainText(
        `© ${new Date().getFullYear()} Steven Cleveland`,
      );
      await settled(page);
      expect(errors).toEqual([]);
    });
  }

  test("/de/monitor is always dark and not indexed", async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 1000, height: 549 },
      colorScheme: "light",
    });
    const page = await context.newPage();
    const errors = collectErrors(page);
    await page.goto("/de/monitor");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    const background = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(background).toBe("rgb(11, 15, 17)");
    // No tools in the monitor header.
    await expect(page.locator(".tools")).toHaveCount(0);
    await settled(page);
    expect(errors).toEqual([]);
    await context.close();
  });

  test("skip link sits in the header and the language switch names its visible label", async ({
    page,
  }) => {
    await page.goto("/de");
    await expect(page.locator("header.topbar > a.skip")).toHaveCount(1);
    await expect(page.locator("body > a.skip")).toHaveCount(0);
    await expect(page.getByRole("link", { name: /^EN/ })).toBeVisible();
    await page.goto("/en");
    await expect(page.getByRole("link", { name: /^DE/ })).toBeVisible();
  });

  test("root redirects to /de", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/de$/);
  });

  for (const lang of ["de", "en"]) {
    test(`/${lang} has a preview image for shared links`, async ({ page, request }) => {
      await page.goto(`/${lang}`);
      const image = await page.locator('meta[property="og:image"]').getAttribute("content");
      expect(image).toMatch(new RegExp(`/og/og-${lang}\\.jpg$`));
      await expect(page.locator('meta[property="og:image:width"]')).toHaveAttribute(
        "content",
        "1200",
      );
      await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
        "content",
        "summary_large_image",
      );
      const response = await request.get(new URL(image!).pathname);
      expect(response.status()).toBe(200);
      expect(response.headers()["content-type"]).toBe("image/jpeg");
    });
  }

  test("unknown languages return 404", async ({ request }) => {
    for (const path of ["/fr", "/fr/impressum"]) {
      expect((await request.get(path)).status(), path).toBe(404);
    }
  });

  test("unknown pages show the custom 404 page", async ({ page }) => {
    for (const path of ["/fr", "/de/gibt-es-nicht"]) {
      const response = await page.goto(path);
      expect(response?.status(), path).toBe(404);
      await expect(
        page.getByRole("heading", { level: 1, name: "Seite nicht gefunden" }),
      ).toBeVisible();
      await expect(page.getByRole("link", { name: "Zur Startseite" })).toHaveAttribute(
        "href",
        "/de",
      );
      await expect(page.getByRole("link", { name: "Go to the English version" })).toHaveAttribute(
        "href",
        "/en",
      );
    }
  });

  for (const [path, name, title, text] of [
    ["/de/datenschutz", "Datenschutz", "Datenschutzerklärung", "Vercel"],
    ["/en/datenschutz", "Privacy", "Privacy policy", "Vercel"],
    ["/de/impressum", "Impressum", "Impressum", "§ 5 DDG"],
    ["/en/impressum", "Legal notice", "Legal notice", "§ 5 DDG"],
  ] as const) {
    test(`${path} is linked in the footer and starts at the top`, async ({ page }) => {
      const errors = collectErrors(page);
      await page.goto(path.slice(0, 3));
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.locator("footer").getByRole("link", { name, exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`${path}$`));
      await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
      await expect(page.locator("main")).toContainText(text);
      await expect(page.locator("main")).toContainText("55546 Pfaffen-Schwabenheim");
      // Sub-headings follow the h1 directly (no skipped level).
      await expect(page.locator("main h2").first()).toBeVisible();
      await expect(page.locator("main h3")).toHaveCount(0);
      await expect(
        page.locator("main").locator('a[href="mailto:steven_cleveland41@yahoo.com"]'),
      ).toHaveCount(1);
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
      expect(errors).toEqual([]);
    });
  }

  test("external links open safely in a new tab", async ({ page }) => {
    await page.goto("/de");
    const unsafe = await page.$$eval('a[target="_blank"]', (links) =>
      links
        .filter(
          (link) =>
            !/noopener/.test((link as HTMLAnchorElement).rel) ||
            !/noreferrer/.test((link as HTMLAnchorElement).rel),
        )
        .map((link) => link.getAttribute("href")),
    );
    expect(unsafe).toEqual([]);
  });

  test("fonts are self-hosted and loaded", async ({ page }) => {
    const external: string[] = [];
    page.on("request", (request) => {
      const url = new URL(request.url());
      if (url.hostname !== "localhost") external.push(request.url());
    });
    await page.goto("/de");
    await settled(page);
    const families = await page.evaluate(async () => {
      await document.fonts.ready;
      return [...document.fonts].filter((font) => font.status === "loaded").map((f) => f.family);
    });
    expect(families.join(" ")).toMatch(/dmSans|DM Sans/i);
    expect(families.join(" ")).toMatch(/cascadia/i);
    expect(external).toEqual([]);
  });
});
