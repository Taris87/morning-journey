import { expect, test, type Page } from "@playwright/test";

/** Scrolls so the track of a gate is at `progress` (0 = pinned at the top, 1 = end of the pin). */
async function scrollGate(page: Page, gate: number, progress: number) {
  await page.evaluate(
    ({ gate, progress }) => {
      const element = document.querySelector(`[data-world-gate="${gate}"]`)!;
      const rect = element.getBoundingClientRect();
      const top = rect.top + window.scrollY;
      window.scrollTo(0, Math.round(top + progress * (rect.height - window.innerHeight)));
    },
    { gate, progress },
  );
}

/** The motion layers start with hydration, which can lag behind under parallel test load. */
const motionReady = (page: Page) =>
  expect(page.locator("html")).toHaveClass(/sc-on/, { timeout: 20_000 });

const stageState = (page: Page) =>
  page.evaluate(() => {
    const stage = document.querySelector<HTMLElement>(".world-stage")!;
    const role = (world: number) =>
      stage.querySelector<HTMLElement>(`[data-world-scene="${world}"]`)!.dataset.portalRole ?? "";
    return {
      portal: stage.dataset.portal ?? "",
      q: Number(stage.style.getPropertyValue("--q") || "NaN"),
      roles: [1, 2, 3, 4, 5].map(role),
    };
  });

test.describe("portal rides between the worlds", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("the gate pins its text while the next world opens in a growing window", async ({
    page,
  }) => {
    await page.goto("/de#inhalt");
    await motionReady(page);
    const gate = page.locator('[data-world-gate="3"]');
    // The track is part of the first layout: about two viewports high.
    expect((await gate.boundingBox())!.height).toBeGreaterThan(1.8 * 900);

    await scrollGate(page, 3, 0.5);
    await expect.poll(async () => (await stageState(page)).q).toBeCloseTo(0.5, 1);
    expect(await stageState(page)).toMatchObject({
      portal: "3",
      roles: ["", "from", "to", "", ""],
    });
    await expect(page.locator("header .world-ind")).toHaveText("Welt 2 → 3 · Anwenden → Bauen");
    // The window covers the middle of the screen, not the whole of it.
    const clip = await page
      .locator('[data-world-scene="3"]')
      .evaluate((scene) => getComputedStyle(scene).clipPath);
    expect(clip).toMatch(/^inset\(/);
    // The text of the gate stays in view and fully opaque.
    const name = page.locator('[data-world-gate="3"] .world-gate-name');
    await expect(name).toBeInViewport();
    for (const part of [".world-gate-kicker", ".world-gate-name", ".world-gate-intro"]) {
      const opacity = await gate.locator(part).evaluate((element) => {
        let node: Element | null = element;
        let value = 1;
        while (node) {
          value *= Number(getComputedStyle(node).opacity);
          node = node.parentElement;
        }
        return value;
      });
      expect(opacity, part).toBe(1);
    }

    // The next world shows clearly in the window: its haze is lighter than at rest, and the
    // gate text keeps its contrast through the shade behind it.
    const haze = (world: number) =>
      page
        .locator(`[data-world-scene="${world}"] .world-haze`)
        .evaluate((el) => Number(getComputedStyle(el).backgroundColor.match(/[\d.]+/g)![3]));
    expect(await haze(3)).toBeLessThan(0.6);
    const shade = await gate
      .locator(".world-gate-copy")
      .evaluate((el) => getComputedStyle(el, "::before").backgroundColor);
    expect(shade).toBe("rgba(11, 15, 17, 0.45)");

    // Past the track the new world rests on its own and the indicator names it.
    await scrollGate(page, 3, 1.4);
    await expect.poll(async () => (await stageState(page)).portal).toBe("");
    expect((await stageState(page)).roles).toEqual(["", "", "", "", ""]);
    await expect(page.locator("html")).toHaveAttribute("data-world", "3");
    await expect(page.locator("header .world-ind")).toHaveText("Welt 3 von 5 · Bauen");
    await expect(page.locator('[data-world-scene="3"]')).toHaveCSS("opacity", "1");
    // At rest the world has its full haze again.
    expect(await haze(3)).toBeCloseTo(0.84, 2);
  });

  test("scrolling back runs the ride in reverse", async ({ page }) => {
    await page.goto("/de#projekte");
    await motionReady(page);
    await expect(page.locator("html")).toHaveAttribute("data-world", "3");
    await scrollGate(page, 3, 0.2);
    await expect.poll(async () => (await stageState(page)).q).toBeCloseTo(0.2, 1);
    expect((await stageState(page)).roles).toEqual(["", "from", "to", "", ""]);
    // Before the gate the old world is back.
    await page.evaluate(() => {
      const gate = document.querySelector('[data-world-gate="3"]')!;
      window.scrollBy(0, gate.getBoundingClientRect().top - window.innerHeight - 200);
    });
    await expect.poll(async () => (await stageState(page)).portal).toBe("");
    await expect(page.locator("html")).toHaveAttribute("data-world", "2");
  });
});

test("in the monitor the gates ride as well", async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 1000, height: 549 } });
  const page = await context.newPage();
  await page.goto("/de/monitor");
  await motionReady(page);
  await scrollGate(page, 2, 0.5);
  await expect.poll(async () => (await stageState(page)).portal).toBe("2");
  // The header of the monitor stays where it is.
  expect(await page.locator(".topbar").evaluate((bar) => bar.getBoundingClientRect().top)).toBe(0);
  await context.close();
});

test("on a phone the gates are shorter tracks", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 375, height: 812 },
    hasTouch: true,
    isMobile: true,
  });
  const page = await context.newPage();
  await page.goto("/de");
  await motionReady(page);
  const height = (await page.locator('[data-world-gate="2"]').boundingBox())!.height;
  expect(height).toBeGreaterThan(1.3 * 812);
  expect(height).toBeLessThan(1.7 * 812);
  await scrollGate(page, 2, 0.5);
  await expect.poll(async () => (await stageState(page)).portal).toBe("2");
  await context.close();
});

test("with reduced motion the gates are short blocks and no ride runs", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  await page.goto("/de#inhalt");
  const gate = page.locator('[data-world-gate="3"]');
  expect((await gate.boundingBox())!.height).toBeLessThan(900);
  await gate.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  expect((await stageState(page)).portal).toBe("");
  await context.close();
});

test("without JavaScript the gates are short blocks", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    javaScriptEnabled: false,
  });
  const page = await context.newPage();
  await page.goto("/de");
  for (const number of [2, 3, 4, 5]) {
    const box = (await page.locator(`[data-world-gate="${number}"]`).boundingBox())!;
    expect(box.height, `gate ${number}`).toBeLessThan(900);
  }
  await context.close();
});

// Deep links land on their section without visible scrolling or a later correction.
for (const { id, size } of [
  { id: "praxis", size: { width: 1440, height: 900 } },
  { id: "projekte", size: { width: 1440, height: 900 } },
  { id: "kenntnisse", size: { width: 1440, height: 900 } },
  { id: "profil", size: { width: 1440, height: 900 } },
  { id: "kontakt", size: { width: 1440, height: 900 } },
  { id: "kenntnisse", size: { width: 375, height: 812 } },
  { id: "profil", size: { width: 1000, height: 549 } },
]) {
  test(`/de#${id} at ${size.width}×${size.height} lands on the section with its world`, async ({
    browser,
  }) => {
    const mobile = size.width < 600;
    const context = await browser.newContext({
      viewport: size,
      hasTouch: mobile,
      isMobile: mobile,
    });
    const page = await context.newPage();
    await page.addInitScript(() => {
      const positions: number[] = [];
      (window as unknown as { __scrolls: number[] }).__scrolls = positions;
      window.addEventListener("scroll", () => positions.push(Math.round(window.scrollY)), {
        passive: true,
      });
    });
    // A font swap is covered in anchors.spec.ts; without the files this test is independent of it.
    await page.route(/\.woff2$/, (route) => route.abort());
    await page.goto(`/de#${id}`);
    await page.waitForLoadState("load");
    await page.waitForTimeout(1200);
    const top = await page.locator(`#${id}`).evaluate((el) => el.getBoundingClientRect().top);
    const { padding, atEnd } = await page.evaluate(() => ({
      padding: parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop),
      atEnd: window.scrollY >= document.documentElement.scrollHeight - window.innerHeight - 1,
    }));
    // At the end of the page (contact) the section may sit lower than the scroll padding.
    if (atEnd) expect(top, `${id} top ${top}`).toBeGreaterThanOrEqual(padding - 2);
    else expect(Math.abs(top - padding), `${id} top ${top}`).toBeLessThanOrEqual(2);
    const positions = await page.evaluate(
      () => (window as unknown as { __scrolls: number[] }).__scrolls,
    );
    // One jump; at most a sub-pixel settling at the very end of the page, never a correction.
    const landed = positions.filter((y) => y > 0);
    expect(Math.max(...landed) - Math.min(...landed), positions.join(",")).toBeLessThanOrEqual(2);
    const world = { praxis: "2", projekte: "3", kenntnisse: "3", profil: "4", kontakt: "5" }[id];
    await expect(page.locator("html")).toHaveAttribute("data-world", world!, { timeout: 20_000 });
    await context.close();
  });
}
