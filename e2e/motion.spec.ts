import { expect, test, type Page } from "@playwright/test";

/** `[data-rv]` elements that are rendered, inside the viewport and still fully transparent. */
function hiddenOnScreen(page: Page) {
  return page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>("[data-rv], [data-rv] *")]
      .filter((element) => {
        const rect = element.getBoundingClientRect();
        if (!rect.width || rect.top >= window.innerHeight || rect.bottom <= 0) return false;
        return getComputedStyle(element).opacity === "0";
      })
      .map((element) => element.id || element.className),
  );
}

test.describe("reduced motion", () => {
  test.use({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });

  test("shows all content at once and never animates", async ({ page }) => {
    await page.goto("/de#inhalt");
    await expect(page.locator("#hero-title")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.classList.contains("rv-on"))).toBe(
      false,
    );
    // Hydration marks the project filter as ready; once that frame has passed nothing may run.
    await expect(page.locator(".tabs[data-ready]")).toBeAttached();
    await page.evaluate(
      () =>
        new Promise<void>((done) =>
          requestAnimationFrame(() =>
            requestAnimationFrame(() => requestAnimationFrame(() => done())),
          ),
        ),
    );
    const running = await page.evaluate(
      () =>
        document.getAnimations().filter((animation) => animation.playState === "running").length,
    );
    expect(running).toBe(0);
    // Jump to the end: nothing waits for a reveal on the way.
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    const transparent = await page.evaluate(
      () =>
        [...document.querySelectorAll("main *")].filter(
          (element) => !element.closest("dialog") && getComputedStyle(element).opacity === "0",
        ).length,
    );
    expect(transparent).toBe(0);
    // Figures show their final value; the header stays.
    await expect(page.locator(".count-live").first()).toHaveText("1,3");
    await page.mouse.move(700, 500);
    await page.mouse.wheel(0, -300);
    await page.mouse.wheel(0, 600);
    await page.waitForTimeout(300);
    await expect(page.locator(".topbar")).not.toHaveClass(/is-hidden/);
  });

  test("the monitor hero is complete without animation", async ({ page }) => {
    await page.setViewportSize({ width: 1000, height: 549 });
    await page.goto("/de/monitor");
    // The hero workflow; the agent flow further down uses the same node style.
    await expect(page.locator("[data-workflow] .node")).toHaveCount(6);
    const states = await page
      .locator("[data-load], [data-workflow] .node")
      .evaluateAll((elements) => elements.map((element) => getComputedStyle(element).opacity));
    expect(states.every((opacity) => opacity === "1")).toBe(true);
  });
});

test.describe("scroll reveals", () => {
  for (const size of [
    { width: 375, height: 812, touch: true, path: "/de" },
    { width: 768, height: 1024, touch: true, path: "/de" },
    { width: 1440, height: 900, touch: false, path: "/de#inhalt" },
    { width: 1440, height: 600, touch: false, path: "/de#projekte" },
    { width: 1000, height: 549, touch: false, path: "/de/monitor" },
    { width: 1440, height: 900, touch: false, path: "/de#kontakt" },
    { width: 375, height: 812, touch: true, path: "/de#nachweise" },
  ]) {
    test(`nothing in the first viewport stays hidden at ${size.width}×${size.height} ${size.path}`, async ({
      browser,
    }) => {
      const context = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        hasTouch: size.touch,
        isMobile: size.touch,
      });
      const page = await context.newPage();
      await page.goto(size.path);
      await page.waitForLoadState("load");
      // Hero build-up is finished after ~1.7 s; reveals use 0.8 s plus stagger.
      await page.waitForTimeout(1900);
      expect(await hiddenOnScreen(page)).toEqual([]);
      await context.close();
    });
  }

  test("content below the fold starts hidden and appears on scroll", async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto("/de#inhalt");
    await expect(page.locator("html")).toHaveClass(/rv-on/);
    const commit = page.locator("li.commit").first();
    expect(await commit.evaluate((element) => getComputedStyle(element).opacity)).toBe("0");
    await commit.scrollIntoViewIfNeeded();
    await expect(commit).toHaveClass(/is-in/);
    await expect.poll(() => commit.evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
    await context.close();
  });

  test("keyboard focus reveals the focused section at once", async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto("/de#inhalt");
    await expect(page.locator("html")).toHaveClass(/rv-on/);
    const contact = page.locator("#kontakt [data-rv]").first();
    await expect(contact).not.toHaveClass(/is-in/);
    // Focus without scrolling: only the focus handler can reveal it.
    await page
      .locator("#kontakt a")
      .first()
      .evaluate((link: HTMLElement) => link.focus({ preventScroll: true }));
    await expect(contact).toHaveClass(/is-in/);
    expect(await page.evaluate(() => window.scrollY)).toBeLessThan(100);
    await context.close();
  });

  test("key figures count up and end on the value from the page", async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto("/de#inhalt");
    await expect(page.locator(".metric .value .sr-only").first()).toHaveText("1,3");
    await page.locator("#profil .metrics").scrollIntoViewIfNeeded();
    await expect(page.locator(".count-live")).toHaveText(["1,3", "1.170", "11+"]);
    await context.close();
  });
});

test.describe("header", () => {
  test("gives way while scrolling down and returns on the way up", async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto("/de#inhalt");
    const header = page.locator(".topbar");
    await page.mouse.move(700, 500);
    for (let step = 0; step < 5; step += 1) {
      await page.mouse.wheel(0, 400);
      await page.waitForTimeout(100);
    }
    await expect(header).toHaveClass(/is-hidden/);
    await expect
      .poll(() => header.evaluate((element) => element.getBoundingClientRect().bottom))
      .toBeLessThanOrEqual(0);
    await page.mouse.wheel(0, -200);
    await expect(header).not.toHaveClass(/is-hidden/);
    await expect
      .poll(() => header.evaluate((element) => element.getBoundingClientRect().top))
      .toBe(0);
    await context.close();
  });

  test("stays fixed in the monitor route", async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 1000, height: 549 } });
    const page = await context.newPage();
    await page.goto("/de/monitor");
    await page.mouse.move(500, 300);
    for (let step = 0; step < 5; step += 1) {
      await page.mouse.wheel(0, 400);
      await page.waitForTimeout(100);
    }
    await page.waitForTimeout(500);
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(1000);
    const header = page.locator(".topbar");
    await expect(header).not.toHaveClass(/is-hidden/);
    expect(await header.evaluate((element) => element.getBoundingClientRect().top)).toBe(0);
    await context.close();
  });
});

test("the workflow signal runs once and only the surname fill loops", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 375, height: 812 },
    hasTouch: true,
    isMobile: true,
  });
  const page = await context.newPage();
  await page.goto("/de");
  const flow = page.locator("[data-workflow]");
  // On a phone the canvas sits below the key facts; the signal waits until it is on screen.
  await flow.scrollIntoViewIfNeeded();
  await expect(flow).toHaveClass(/is-running/, { timeout: 4000 });
  await page.waitForTimeout(6000);
  await expect(flow).not.toHaveClass(/is-running/);
  const looping = await page.evaluate(() =>
    document
      .getAnimations()
      // Animations linked to the scroll count as running for good, but stand still with the page.
      .filter((animation) => animation.timeline === document.timeline)
      .filter(
        (animation) =>
          animation.playState === "running" ||
          animation.effect?.getComputedTiming().iterations === Infinity,
      )
      .map((animation) => (animation as CSSAnimation).animationName ?? "transition"),
  );
  expect(looping).toEqual(["surname-fill"]);
  await context.close();
});

test("the surname fills with green from left to right and back", async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 375, height: 812 } });
  const page = await context.newPage();
  await page.goto("/de");
  const surname = page.locator(".surname-fill");
  await expect(surname).toHaveText("Cleveland");
  const timing = await surname.evaluate((element) => {
    const animation = element
      .getAnimations()
      .find((item) => (item as CSSAnimation).animationName === "surname-fill");
    const computed = animation?.effect?.getComputedTiming();
    return { iterations: computed?.iterations, direction: computed?.direction };
  });
  expect(timing).toEqual({ iterations: Infinity, direction: "alternate" });
  expect(await surname.evaluate((element) => getComputedStyle(element).backgroundClip)).toBe(
    "text",
  );
  await context.close();
});
