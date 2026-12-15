import { expect, test, type Page } from "@playwright/test";

/** Records every scroll position the page passes through, from the very first script on. */
async function recordScroll(page: Page) {
  await page.addInitScript(() => {
    const positions: number[] = [];
    (window as unknown as { __scrolls: number[] }).__scrolls = positions;
    window.addEventListener("scroll", () => positions.push(Math.round(window.scrollY)), {
      passive: true,
    });
  });
}

const scrolls = (page: Page) =>
  page.evaluate(() => (window as unknown as { __scrolls: number[] }).__scrolls);

for (const { path, size, heading } of [
  {
    path: "/de#nachweise",
    size: { width: 375, height: 812, touch: true },
    heading: "#nachweise-title",
  },
  {
    path: "/en#kontakt",
    size: { width: 1440, height: 900, touch: false },
    heading: "#kontakt-title",
  },
]) {
  test(`loading ${path} at ${size.width}px lands on the target without visible scrolling`, async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      hasTouch: size.touch,
      isMobile: size.touch,
    });
    const page = await context.newPage();
    await recordScroll(page);
    await page.goto(path);
    await page.waitForLoadState("load");
    await page.waitForTimeout(1500);
    const positions = await scrolls(page);
    // An instant jump produces one or two scroll events, a smooth scroll many intermediate ones.
    expect(new Set(positions.filter((y) => y > 0)).size, positions.join(",")).toBeLessThanOrEqual(
      2,
    );
    await expect(page.locator(heading)).toBeInViewport();
    await context.close();
  });
}

test("in-page links still scroll smoothly", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 375, height: 812 },
    hasTouch: true,
    isMobile: true,
  });
  const page = await context.newPage();
  await recordScroll(page);
  await page.goto("/de");
  await page.waitForLoadState("load");
  // The smooth scroll is added by the click handler; before hydration a link jumps natively.
  await expect(page.locator("html")).toHaveClass(/sc-on/, { timeout: 20_000 });
  await page
    .locator(".mainnav")
    .getByRole("link", { name: /Kontakt/ })
    .click();
  await expect(page).toHaveURL(/#kontakt$/);
  await expect
    .poll(() => page.locator("#kontakt").evaluate((el) => el.getBoundingClientRect().top), {
      timeout: 10_000,
    })
    .toBeLessThan(140);
  expect(new Set(await scrolls(page)).size).toBeGreaterThan(3);
  await context.close();
});

test("with reduced motion in-page links jump instantly", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 375, height: 812 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  await recordScroll(page);
  await page.goto("/de");
  await page.waitForLoadState("load");
  await page
    .locator(".mainnav")
    .getByRole("link", { name: /Kontakt/ })
    .click();
  await expect(page).toHaveURL(/#kontakt$/);
  await page.waitForTimeout(500);
  expect(new Set((await scrolls(page)).filter((y) => y > 0)).size).toBeLessThanOrEqual(2);
  await context.close();
});

for (const path of ["/de#projekte", "/de#nachweise"]) {
  test(`loading ${path} on a phone causes no layout shift`, async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 375, height: 812 },
      hasTouch: true,
      isMobile: true,
    });
    const page = await context.newPage();
    await page.addInitScript(() => {
      const store = window as unknown as { __cls: number };
      store.__cls = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          store.__cls += (entry as PerformanceEntry & { value: number }).value;
        }
      }).observe({ type: "layout-shift", buffered: true });
    });
    // Without the font files the result does not depend on when they arrive; the test below
    // covers the swap itself.
    await page.route(/\.woff2$/, (route) => route.abort());
    await recordScroll(page);
    await page.goto(path);
    await page.waitForLoadState("load");
    await page.waitForTimeout(2000);
    const cls = await page.evaluate(() => (window as unknown as { __cls: number }).__cls);
    expect(cls).toBeLessThan(0.01);
    // One jump to the target, no correction afterwards.
    expect(new Set((await scrolls(page)).filter((y) => y > 0)).size).toBe(1);
    await context.close();
  });
}

// First-time visitors get the real fonts even on a slow connection. The fallback faces are
// measured against them (src/styles/fonts.css), so the swap hardly moves the page.
for (const { id, size } of [
  { id: "projekte", size: { width: 375, height: 812 } },
  { id: "profil", size: { width: 1000, height: 549 } },
]) {
  test(`late fonts replace the fallback on /de#${id} at ${size.width}px and keep the target`, async ({
    browser,
  }) => {
    const mobile = size.width < 600;
    const context = await browser.newContext({
      viewport: size,
      hasTouch: mobile,
      isMobile: mobile,
    });
    const page = await context.newPage();
    await page.route(/\.woff2$/, async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      await route.continue();
    });
    await page.addInitScript(() => {
      const store = window as unknown as { __cls: number };
      store.__cls = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          store.__cls += (entry as PerformanceEntry & { value: number }).value;
        }
      }).observe({ type: "layout-shift", buffered: true });
    });
    await page.goto(`/de#${id}`);
    await page.waitForLoadState("load");

    // The font that is really painted, not only the one that is declared.
    const session = await context.newCDPSession(page);
    await session.send("DOM.enable");
    await session.send("CSS.enable");
    const { root } = await session.send("DOM.getDocument", { depth: 0 });
    const { nodeId } = await session.send("DOM.querySelector", {
      nodeId: root.nodeId,
      selector: `#${id}-title`,
    });
    await expect
      .poll(
        async () => {
          const { fonts } = await session.send("CSS.getPlatformFontsForNode", { nodeId });
          return fonts.map((font) => font.familyName).join(", ");
        },
        { timeout: 20_000 },
      )
      .toContain("DM Sans");

    const offset = () =>
      page
        .locator(`#${id}`)
        .evaluate((el) =>
          Math.abs(
            el.getBoundingClientRect().top -
              parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop),
          ),
        );
    await expect.poll(offset).toBeLessThanOrEqual(2);
    const cls = await page.evaluate(() => (window as unknown as { __cls: number }).__cls);
    expect(cls).toBeLessThan(0.05);
    await context.close();
  });
}
