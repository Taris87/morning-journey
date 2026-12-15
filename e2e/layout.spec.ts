import { expect, test } from "@playwright/test";

const WIDTHS = [
  { width: 320, height: 700, touch: true },
  { width: 375, height: 812, touch: true },
  { width: 768, height: 1024, touch: true },
  { width: 1440, height: 900, touch: false },
];

for (const size of WIDTHS) {
  test(`no horizontal overflow at ${size.width}px`, async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      hasTouch: size.touch,
      isMobile: size.touch,
    });
    const page = await context.newPage();
    for (const path of ["/de#inhalt", "/en#inhalt"]) {
      await page.goto(path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, path).toBeLessThanOrEqual(0);
    }
    await context.close();
  });
}

for (const { width, height } of WIDTHS) {
  test(`no horizontal overflow without JavaScript at ${width}px`, async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width, height },
      javaScriptEnabled: false,
    });
    const page = await context.newPage();
    for (const path of ["/de", "/en"]) {
      await page.goto(path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, path).toBeLessThanOrEqual(0);
    }
    await context.close();
  });
}

// The sections clip sideways, so a text that no longer wraps would not widen the page: every
// text has to fit its own box as well.
for (const { width, height } of [...WIDTHS, { width: 1000, height: 700 }]) {
  test(`every text wraps inside its box at ${width}px`, async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width, height } });
    const page = await context.newPage();
    for (const path of ["/de#inhalt", "/en#inhalt"]) {
      await page.goto(path);
      await expect(page.locator("html")).toHaveClass(/sc-on/, { timeout: 20_000 });
      const wide = await page.locator("main :is(h1, h2, h3, p, dd)").evaluateAll((items) =>
        items
          .filter((item) => {
            if (!item.clientWidth || item.closest("dialog, [aria-hidden=true], .sr-only, .preview"))
              return false;
            // The text itself, without decorative pseudo-elements around the box.
            const text = document.createRange();
            text.selectNodeContents(item);
            return text.getBoundingClientRect().width > item.getBoundingClientRect().width + 2;
          })
          .map((item) => `${item.className || item.tagName}: ${item.textContent?.slice(0, 40)}`),
      );
      expect(wide, path).toEqual([]);
    }
    await context.close();
  });
}

// The monitor route is made for the 1000 × 549 frame of the desk scene; opened directly in a
// narrower window it must not widen the page either.
for (const size of [WIDTHS[1]!, WIDTHS[2]!]) {
  test(`the monitor route has no horizontal overflow at ${size.width}px`, async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      hasTouch: size.touch,
      isMobile: size.touch,
    });
    const page = await context.newPage();
    await page.goto("/de/monitor");
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    // The nav strip ends at the window edge and scrolls sideways instead.
    const nav = (await page.locator(".mainnav").boundingBox())!;
    expect(nav.x + nav.width).toBeLessThanOrEqual(size.width);
    await context.close();
  });
}

test("screenshots are never upscaled by more than 1.5x", async ({ browser }) => {
  // Four viewports with lazy images each; generous limit for slower machines.
  test.setTimeout(120_000);
  for (const size of WIDTHS) {
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      deviceScaleFactor: 1,
      hasTouch: size.touch,
      isMobile: size.touch,
    });
    const page = await context.newPage();
    await page.goto("/de#inhalt");
    // Project screenshots, the portrait, the photos of the world stage and of the world bar.
    const images = page.locator(".shot > img, .who img, .world-stage img, .world-bar img");
    const count = await images.count();
    expect(count).toBeGreaterThanOrEqual(25);
    for (let index = 0; index < count; index += 1) {
      const image = images.nth(index);
      if (!(await image.isVisible())) continue;
      await image.scrollIntoViewIfNeeded();
      await expect
        .poll(() =>
          image.evaluate(
            (element: HTMLImageElement) => element.complete && element.naturalWidth > 0,
          ),
        )
        .toBe(true);
      const factor = await image.evaluate((element: HTMLImageElement) => {
        const zoom = Number(element.dataset.zoom ?? "1");
        const width = element.getBoundingClientRect().width / zoom; // box before the CSS zoom
        const box = element.getBoundingClientRect();
        // object-fit: cover scales by the larger ratio of box to source.
        const cover = Math.max(
          width / element.naturalWidth,
          box.height / zoom / element.naturalHeight,
        );
        return cover * zoom * window.devicePixelRatio;
      });
      expect(factor, `${size.width}px image ${index}`).toBeLessThanOrEqual(1.5);
    }
    await context.close();
  }
});
