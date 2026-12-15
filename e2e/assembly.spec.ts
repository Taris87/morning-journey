import { expect, test, type Page } from "@playwright/test";

const PARTS = [".certs > .card", ".skills > .card", ".layers > .layer", ".layer .stack li"];

/** Gap between the first and the second stack layer. */
const layerGap = (page: Page) =>
  page.evaluate(() => {
    const [first, second] = [...document.querySelectorAll(".layers > .layer")].map((layer) =>
      layer.getBoundingClientRect(),
    );
    return second!.top - first!.bottom;
  });

/** Scrolls so the top edge of `selector` sits at `share` of the viewport height. */
async function placeTop(page: Page, selector: string, share: number) {
  await page.evaluate(
    ({ selector, share }) => {
      const element = document.querySelector(selector)!;
      const top = element.getBoundingClientRect().top + window.scrollY;
      window.scrollTo(0, Math.round(top - share * window.innerHeight));
    },
    { selector, share },
  );
}

/**
 * Scrolls so the view progress of `selector` (`data-sc="view"`) is `progress`, then waits until
 * its eased progress has arrived there; independent of element heights and machine speed.
 */
async function placeProgress(page: Page, selector: string, progress: number) {
  await page.evaluate(
    ({ selector, progress }) => {
      const element = document.querySelector(selector)!;
      const rect = element.getBoundingClientRect();
      const viewport = window.innerHeight;
      // view progress: (viewport - top) / (height + viewport)
      const top = viewport - progress * (rect.height + viewport);
      window.scrollTo(0, Math.round(rect.top + window.scrollY - top));
    },
    { selector, progress },
  );
  await expect
    .poll(
      () =>
        page
          .locator(selector)
          .first()
          .evaluate((element) => {
            const rect = element.getBoundingClientRect();
            const viewport = window.innerHeight;
            const target = Math.min(
              1,
              Math.max(0, (viewport - rect.top) / (rect.height + viewport)),
            );
            const { style, dataset } = element as HTMLElement;
            // On phones the browser links these itself: always exactly at the scroll position.
            if (dataset.scNative !== undefined && window.innerWidth < 900) return 0;
            const value = style.getPropertyValue(dataset.scVar ?? "--p");
            if (!value) return 1;
            return Math.abs(Number(value) - target);
          }),
      // The glide advances once per frame; under parallel test load frames come slowly.
      { timeout: 20_000 },
    )
    .toBeLessThan(0.002);
}

test.describe("assembly of credentials and skills", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("the stack layers start pulled apart and close up while they rise into view", async ({
    page,
  }) => {
    await page.goto("/de#inhalt");
    // The scroll scenes start with hydration, which can lag behind under parallel test load.
    await expect(page.locator("html")).toHaveClass(/sc-on/, { timeout: 20_000 });
    // Just entering at the bottom: apart in height (and depth).
    await placeProgress(page, ".layers", 0.04);
    await expect.poll(() => layerGap(page)).toBeGreaterThan(25);
    expect(
      await page
        .locator(".layer .stack li")
        .first()
        .evaluate((chip) => getComputedStyle(chip).rotate),
    ).not.toBe("none");
    // Further up (the layers from a progress of about 0.42 on, the chips from 0.53) everything
    // is in place; the reveal of the layers has finished by then as well.
    await placeProgress(page, ".layers", 0.6);
    await expect.poll(() => layerGap(page), { timeout: 10_000 }).toBeLessThan(11);
    await expect
      .poll(() =>
        page
          .locator(".layer .stack li")
          .first()
          .evaluate((chip) => getComputedStyle(chip).rotate),
      )
      .toMatch(/^(none|0deg)$/);
  });

  test("the chips gather together in the middle of the screen and never cover each other", async ({
    page,
  }) => {
    await page.goto("/de#inhalt");
    await expect(page.locator("html")).toHaveClass(/sc-on/, { timeout: 20_000 });
    /** Distance of every chip to its place, and pairs that lie on top of each other. */
    const chips = () =>
      page.locator(".layer .stack").evaluateAll((rows) => {
        const away: number[] = [];
        let covered = 0;
        for (const row of rows) {
          const boxes = [...row.children].map((chip) => {
            const [x = 0, y = 0] = getComputedStyle(chip).translate.split(" ").map(parseFloat);
            away.push(Math.hypot(x || 0, y || 0));
            return chip.getBoundingClientRect();
          });
          boxes.forEach((a, index) => {
            covered += boxes
              .slice(index + 1)
              .filter(
                (b) =>
                  Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 &&
                  Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1,
              ).length;
          });
        }
        return { nearest: Math.min(...away), farthest: Math.max(...away), covered };
      });
    // Coming up from below: all of them still lie scattered.
    await placeProgress(page, ".layers", 0.14);
    const scattered = await chips();
    expect(scattered.nearest).toBeGreaterThan(15);
    expect(scattered.covered).toBe(0);
    // Around the middle of the screen all are on their way at the same time.
    await placeProgress(page, ".layers", 0.35);
    const gathering = await chips();
    expect(gathering.nearest).toBeGreaterThan(5);
    expect(gathering.farthest).toBeLessThan(scattered.farthest * 0.75);
    expect(gathering.covered).toBe(0);
    await placeProgress(page, ".layers", 0.6);
    expect((await chips()).farthest).toBeLessThan(0.5);
  });

  test("a turn of the wheel moves the chips softly instead of in one jump", async ({ page }) => {
    await page.goto("/de#inhalt");
    await expect(page.locator("html")).toHaveClass(/sc-on/, { timeout: 20_000 });
    await placeProgress(page, ".layers", 0.3);
    await page.evaluate(() => {
      const chip = [...document.querySelectorAll(".layer:nth-child(2) .stack li")].at(-1)!;
      const store = window as unknown as { __steps: number[] };
      store.__steps = [];
      let last = parseFloat(getComputedStyle(chip).translate);
      const watch = () => {
        const now = parseFloat(getComputedStyle(chip).translate);
        store.__steps.push(Math.abs(now - last));
        last = now;
        requestAnimationFrame(watch);
      };
      requestAnimationFrame(watch);
    });
    await page.mouse.move(700, 450);
    await page.mouse.wheel(0, 100);
    await page.waitForTimeout(1200);
    const steps = (
      await page.evaluate(() => (window as unknown as { __steps: number[] }).__steps)
    ).filter((step) => step > 0.05);
    const way = steps.reduce((sum, step) => sum + step, 0);
    expect(way).toBeGreaterThan(20);
    // Spread over many frames; no single one carries more than a third of the way.
    expect(steps.length).toBeGreaterThan(8);
    expect(Math.max(...steps)).toBeLessThan(way / 3);
  });

  test("the bands of the marquee glide slower than the page scrolls", async ({ page }) => {
    await page.goto("/de#inhalt");
    await expect(page.locator("html")).toHaveClass(/sc-on/, { timeout: 20_000 });
    const measure = async (progress: number) => {
      await placeProgress(page, ".mq-row", progress);
      return page.locator(".mq-row").evaluateAll((rows) => ({
        scroll: window.scrollY,
        left: rows.map((row) => row.getBoundingClientRect().left),
      }));
    };
    const before = await measure(0.3);
    const after = await measure(0.7);
    const scrolled = after.scroll - before.scroll;
    const moved = after.left.map((left, index) => left - before.left[index]!);
    expect(moved[0]).toBeLessThan(0);
    expect(moved[1]).toBeGreaterThan(0);
    for (const way of moved) {
      expect(Math.abs(way)).toBeGreaterThan(scrolled * 0.2);
      expect(Math.abs(way)).toBeLessThan(scrolled);
    }
  });

  test("credential cards arrive from scattered positions", async ({ page }) => {
    await page.goto("/de#inhalt");
    await expect(page.locator("html")).toHaveClass(/sc-on/, { timeout: 20_000 });
    // The progress belongs to the group (.certs), the cards follow it.
    const card = page.locator(".certs > .gcard");
    await placeProgress(page, ".certs", 0.02);
    await expect
      .poll(() => card.evaluate((el) => getComputedStyle(el).rotate))
      .not.toMatch(/^(none|0deg)$/);
    // In place from a progress of about 0.31 (second card 0.36) on.
    await placeProgress(page, ".certs", 0.5);
    await expect
      .poll(() => card.evaluate((el) => getComputedStyle(el).rotate))
      .toMatch(/^(none|0deg)$/);
  });
});

test("with reduced motion every part rests in place at once", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  await page.goto("/de#kenntnisse");
  await expect(page.locator(".tabs[data-ready]")).toBeAttached();
  for (const selector of PARTS) {
    const states = await page.locator(selector).evaluateAll((items) =>
      items.map((item) => {
        const style = getComputedStyle(item);
        return `${style.translate}|${style.rotate}|${style.opacity}`;
      }),
    );
    expect(states.length, selector).toBeGreaterThan(1);
    for (const state of states) expect(state, selector).toBe("none|none|1");
  }
  expect(await layerGap(page)).toBeLessThan(11);
  await context.close();
});

test("on a phone a scattered card never widens the page", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 375, height: 812 },
    hasTouch: true,
    isMobile: true,
  });
  const page = await context.newPage();
  await page.goto("/de");
  for (const selector of [".certs > .card", ".skills > .card", ".layers"]) {
    await placeTop(page, selector, 0.95);
    await page.waitForTimeout(300);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      ),
      selector,
    ).toBeLessThanOrEqual(0);
  }
  await context.close();
});

test("on a phone the chips fly in from both sides and are settled above the middle", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
  });
  const page = await context.newPage();
  await page.goto("/de#inhalt");
  await expect(page.locator("html")).toHaveClass(/sc-on/, { timeout: 20_000 });
  const layer = page.locator(".layer").nth(1);
  /** Sideways way of every chip that is left when the top of the card stands at `share`. */
  const ways = async (share: number) => {
    await layer.evaluate((card, at) => {
      let top = 0;
      for (let node = card as HTMLElement | null; node; node = node.offsetParent as HTMLElement)
        top += node.offsetTop;
      window.scrollTo(0, top - window.innerHeight * at);
    }, share);
    await page.waitForTimeout(900);
    return layer
      .locator(".stack li")
      .evaluateAll((chips) =>
        chips.map((chip) => parseFloat(getComputedStyle(chip).translate) || 0),
      );
  };
  // The card comes in from below: the chips are still far away, on the left and on the right.
  const far = await ways(0.95);
  expect(Math.min(...far.map(Math.abs))).toBeGreaterThan(150);
  expect(Math.min(...far)).toBeLessThan(0);
  expect(Math.max(...far)).toBeGreaterThan(0);
  // Around the middle they are on their way, higher up all are in place.
  const flying = await ways(0.6);
  expect(Math.max(...flying.map(Math.abs))).toBeGreaterThan(60);
  expect(Math.max(...(await ways(0.2)).map(Math.abs))).toBeLessThan(2);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBe(
    0,
  );
  await context.close();
});
