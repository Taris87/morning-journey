import { expect, test, type Page } from "@playwright/test";

/**
 * Opens the projects and waits until the scroll scenes drive the gallery. Under the load of
 * parallel test workers hydration can finish several seconds after the load event (on desktop
 * the hidden monitor of the desk scene loads a second copy of the application).
 */
async function openProjects(page: Page) {
  await page.goto("/de#projekte");
  await page.waitForLoadState("load");
  await expect
    .poll(
      () =>
        page
          .locator("[data-gallery]")
          .evaluate((el) => (el as HTMLElement).style.getPropertyValue("--p")),
      { timeout: 20_000 },
    )
    .not.toBe("");
}

/** Scrolls the pinned gallery track so that card `index` rests in the middle. */
async function showCard(page: Page, index: number) {
  await page.evaluate((index) => {
    const gallery = document.querySelector<HTMLElement>("[data-gallery]")!;
    const rect = gallery.getBoundingClientRect();
    const total = Number(gallery.dataset.cards);
    const share = total <= 1 ? 0 : index / (total - 1);
    window.scrollTo(
      0,
      Math.round(rect.top + window.scrollY + share * (rect.height - window.innerHeight)),
    );
  }, index);
}

/**
 * Box of a case relative to the viewport once the rail has glided to the scroll position: the
 * eased `--p` of the track has reached the progress measured from its position.
 */
async function settledBox(page: Page, selector: string) {
  await expect
    .poll(
      () =>
        page.locator("[data-gallery]").evaluate((el) => {
          const rect = el.getBoundingClientRect();
          const distance = rect.height - window.innerHeight;
          const target =
            distance <= 0
              ? rect.top <= 0
                ? 1
                : 0
              : Math.min(1, Math.max(0, -rect.top / distance));
          const eased = Number((el as HTMLElement).style.getPropertyValue("--p"));
          return Math.abs(eased - target);
        }),
      { timeout: 10_000 },
    )
    // Below the last step of the glide (0.0004): the rail rests. A wider limit would measure it
    // while it still moves by a few pixels.
    .toBeLessThan(0.0002);
  return (await page.locator(selector).boundingBox())!;
}

const progress = (page: Page) => page.locator(".gallery-progress > span:first-child");

test.describe("horizontal project gallery", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("the cases stand side by side and the scroll moves them sideways", async ({ page }) => {
    await openProjects(page);
    const first = await page.locator("#case-live-ticker").boundingBox();
    const second = await page.locator("#case-touren").boundingBox();
    expect(second!.x).toBeGreaterThan(first!.x + first!.width);
    expect(Math.abs(second!.y + second!.height / 2 - (first!.y + first!.height / 2))).toBeLessThan(
      40,
    );
    await expect(progress(page)).toHaveText("Projekt 1 von 7");
    await expect(page.locator(".gallery-hint")).toBeVisible();
    await expect(page.locator(".gallery-hint")).toHaveAttribute("aria-hidden", "true");
    await expect(page.locator(".gallery-progress")).toHaveAttribute("aria-hidden", "true");
    // The help for screen readers exists only while the gallery is active.
    await expect(page.locator(".gallery-sr")).toHaveCSS("display", "block");
    await expect(page.locator(".gallery-sr")).toHaveText(/fährt dabei in die Mitte/);

    // The compact title waits until the stage is pinned (the heading is still in view) ...
    const title = page.locator(".gallery-title");
    await expect(title).toHaveText("Was ich gebaut habe.");
    await expect(title).toHaveAttribute("aria-hidden", "true");
    await expect(title).toHaveCSS("opacity", "0");

    await showCard(page, 3);
    await expect(progress(page)).toHaveText("Projekt 4 von 7");
    const card = await settledBox(page, "#case-casecobra");
    expect(Math.abs(card.x + card.width / 2 - 720)).toBeLessThan(4);
    // ... and then stays above the cards while they ride.
    await expect(page.locator("[data-gallery]")).toHaveAttribute("data-pinned", "");
    await expect(title).toHaveCSS("opacity", "1");
    await expect(title).toBeInViewport();
    expect((await title.boundingBox())!.y + (await title.boundingBox())!.height).toBeLessThan(
      card.y,
    );
    // The learning projects stay below the gallery in their grid.
    const minis = await page.locator(".minis").boundingBox();
    expect(minis!.y).toBeGreaterThan(card.y + card.height);
  });

  for (const viewport of [
    { width: 1440, height: 900 },
    { width: 1200, height: 720 },
  ]) {
    test(`every card fits into ${viewport.width}×${viewport.height} when it is in the middle`, async ({
      browser,
    }) => {
      // Seven cards, each scrolled to and measured once its glide has settled.
      test.setTimeout(60_000);
      const context = await browser.newContext({ viewport });
      const page = await context.newPage();
      await openProjects(page);
      const ids = await page
        .locator("[data-gallery] article.case")
        .evaluateAll((items) => items.map((item) => item.id));
      for (const [index, id] of ids.entries()) {
        await showCard(page, index);
        const box = await settledBox(page, `#${id}`);
        const label = `${id} at ${viewport.width}×${viewport.height}`;
        expect(box.x, label).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width, label).toBeLessThanOrEqual(viewport.width);
        // Below the header (61 px) and the compact title, and above the bottom edge.
        const title = (await page.locator(".gallery-title").boundingBox())!;
        expect(box.y, label).toBeGreaterThanOrEqual(Math.max(61, title.y + title.height));
        expect(box.y + box.height, label).toBeLessThanOrEqual(viewport.height);
      }
      // No step of the agent flow breaks inside a word in the details.
      await showCard(page, 2);
      await settledBox(page, "#case-agenten");
      await page.locator("#case-agenten .details").click();
      await expect(page.getByRole("dialog").locator(".flow .node").first()).toBeVisible();
      const overflowing = await page
        .locator("dialog[open] .flow .node b")
        .evaluateAll((items) =>
          items
            .filter((item) => item.scrollWidth > item.clientWidth + 1)
            .map((item) => item.textContent),
        );
      expect(overflowing).toEqual([]);
      await context.close();
    });
  }

  test("the filter sets the length of the track and the progress", async ({ page }) => {
    await openProjects(page);
    // Position in the document: a click may scroll the button into view, the layout must not move.
    const heading = page.locator("#projekte-title");
    const top = () => heading.evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
    const headingTop = await top();
    const trackHeight = () =>
      page.locator("[data-gallery]").evaluate((el) => el.getBoundingClientRect().height);
    const full = await trackHeight();
    const group = page.getByRole("group", { name: "Projekte filtern" });

    await group.getByRole("button", { name: "websites" }).click();
    await expect(progress(page)).toHaveText("Projekt 1 von 3");
    expect(await trackHeight()).toBeLessThan(full);
    await group.getByRole("button", { name: "ki-systeme" }).click();
    await expect(progress(page)).toHaveText("Projekt 1 von 1");
    // A single card: the track is one viewport high and nothing above it moved.
    expect(Math.round(await trackHeight())).toBe(900);
    expect(await top()).toBeCloseTo(headingTop, 0);
    const card = await settledBox(page, "#case-agenten");
    expect(Math.abs(card.x + card.width / 2 - 720)).toBeLessThan(4);
    // Only learning projects: no gallery at all.
    await group.getByRole("button", { name: "lernprojekte" }).click();
    await expect(page.locator("[data-gallery]")).toBeHidden();
  });

  test("keyboard focus moves a case into the middle, completely visible", async ({ page }) => {
    await openProjects(page);
    // Tab from the last control of the fourth case into the fifth.
    await page.locator("#case-casecobra .links a").last().focus();
    await page.keyboard.press("Tab");
    await expect(page.locator("#case-blockhaus .details")).toBeFocused();
    await expect(progress(page)).toHaveText("Projekt 5 von 7");
    const card = await settledBox(page, "#case-blockhaus");
    expect(card.x).toBeGreaterThanOrEqual(0);
    expect(card.x + card.width).toBeLessThanOrEqual(1440);
    expect(card.y).toBeGreaterThanOrEqual(0);
    expect(card.y + card.height).toBeLessThanOrEqual(900);
    expect(Math.abs(card.x + card.width / 2 - 720)).toBeLessThan(4);
    // The reveal never leaves a focused case transparent.
    await expect(page.locator("#case-blockhaus")).toHaveClass(/is-in/);
    // The neighbours are dimmed, but their text keeps AA contrast (layer at most 0.45).
    const dimming = (selector: string) =>
      page.locator(selector).evaluate((el) => {
        const layer = getComputedStyle(el, "::before");
        return Number(layer.backgroundColor.match(/[\d.]+/g)![3]) * Number(layer.opacity);
      });
    expect(await dimming("#case-vital")).toBeGreaterThan(0.3);
    expect(await dimming("#case-vital")).toBeLessThanOrEqual(0.45);
    expect(await dimming("#case-blockhaus")).toBeLessThan(0.05);
  });

  test("role, task and process stay reachable through the details of each card", async ({
    page,
  }) => {
    await openProjects(page);
    // In the compact card the definitions are not shown ...
    await expect(page.locator("#case-touren > div > dl > .def").first()).toBeHidden();
    // The title carries a soft hyphen (Transport­unternehmen), hence the expressions.
    const button = page.getByRole("button", { name: /^details: Touren-Automatisierung für ein/ });
    // details, three dialogs, live demo and source code of the live ticker, then the next card.
    await page.locator("#case-live-ticker .details").focus();
    for (let step = 0; step < 6; step += 1) await page.keyboard.press("Tab");
    await expect(button).toBeFocused();
    await page.keyboard.press("Enter");
    // ... they open in a dialog with the title of the case.
    const dialog = page.getByRole("dialog", { name: /^Touren-Automatisierung für ein/ });
    await expect(dialog).toBeVisible();
    await expect(dialog.locator("dt:visible")).toHaveText([
      "Rolle",
      "Aufgabe",
      "Ablauf",
      "Planung",
      "Grundsatz",
      "Qualität",
      "Stand",
    ]);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(button).toBeFocused();

    // The step texts of the process log are in the details of the first case.
    await showCard(page, 0);
    await settledBox(page, "#case-live-ticker");
    await page.locator("#case-live-ticker .details").click();
    const log = page.getByRole("dialog").locator(".log");
    await expect(log.locator("li span").first()).toContainText("Empfängt neue Zeiteinträge");
  });

  test("the steps of a project are in its details, the card shows the picture", async ({
    page,
  }) => {
    await openProjects(page);
    await showCard(page, 2);
    await settledBox(page, "#case-agenten");
    await expect(page.locator("#case-agenten .media img")).toBeVisible();
    await expect(page.locator("#case-agenten .media .flow")).toBeHidden();
    await page.locator("#case-agenten .details").click();
    const node = page.getByRole("dialog").locator(".flow .node").last();
    await expect(node).toHaveText(/Pull Request/);
    await expect.poll(() => node.evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
  });
});

for (const { name, options } of [
  { name: "with reduced motion", options: { reducedMotion: "reduce" as const } },
  { name: "without JavaScript", options: { javaScriptEnabled: false } },
  { name: "in a low window", options: { viewport: { width: 1440, height: 700 } } },
  {
    name: "on a phone without JavaScript",
    options: {
      viewport: { width: 375, height: 812 },
      isMobile: true,
      javaScriptEnabled: false,
    },
  },
]) {
  test(`${name} the cases stay in their vertical layout`, async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      ...options,
    });
    const page = await context.newPage();
    await page.goto("/de#projekte");
    const first = (await page.locator("#case-live-ticker").boundingBox())!;
    const second = (await page.locator("#case-touren").boundingBox())!;
    expect(second.y).toBeGreaterThanOrEqual(first.y + first.height - 1);
    await expect(page.locator(".gallery-progress")).toBeHidden();
    await expect(page.locator(".gallery-hint")).toBeHidden();
    await expect(page.locator(".gallery-sr")).toHaveCSS("display", "none");
    // Everything of a case is in the case itself; no details button is needed.
    await expect(page.locator("#case-touren dt").first()).toBeVisible();
    await expect(page.locator("#case-touren .details")).toBeHidden();
    await context.close();
  });
}

test.describe("card stack on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  const card = (page: Page, index: number) => page.locator("article.case:visible").nth(index);

  /** Scrolls until card `index` rests below the header. */
  async function rest(page: Page, index: number) {
    await page
      .locator("article.case")
      .first()
      .evaluate((first, place) => {
        const rail = first.parentElement!.getBoundingClientRect();
        const cards = first.parentElement!.querySelectorAll("article.case:not([hidden])").length;
        const top = rail.top + window.scrollY - parseFloat(getComputedStyle(first).top);
        window.scrollTo({ top: top + (rail.height / cards) * place, behavior: "instant" });
      }, index);
    // The card lies on top at its place, and the ones before it know their depth.
    await expect
      .poll(() =>
        page.locator("article.case:not([hidden])").evaluateAll((cards, place) => {
          const depth = (card?: Element) =>
            Number((card as HTMLElement | undefined)?.style.getPropertyValue("--past") || 0);
          return [depth(cards[place]), place ? depth(cards[place - 1]) : 1];
        }, index),
      )
      .toEqual([expect.closeTo(0, 1), expect.closeTo(1, 1)]);
  }

  test.beforeEach(async ({ page }) => {
    await page.goto("/de#projekte");
    await expect(page.locator("html")).toHaveClass(/sc-on/, { timeout: 20_000 });
  });

  test("the next card slides over the one before it", async ({ page }) => {
    await rest(page, 0);
    const first = (await card(page, 0).boundingBox())!;
    expect(first.y + first.height).toBeLessThanOrEqual(844);
    const below = (await card(page, 1).boundingBox())!;
    expect(below.y).toBeGreaterThan(first.y + first.height - 1);

    await rest(page, 1);
    const covered = (await card(page, 0).boundingBox())!;
    const second = (await card(page, 1).boundingBox())!;
    // The first card stays in the pile, a little smaller, and the second lies on it.
    expect(Math.abs(covered.y - first.y)).toBeLessThan(4);
    expect(covered.width).toBeLessThan(second.width);
    expect(second.y - covered.y).toBeLessThan(12);
    const top = await page.evaluate(
      ([x, y]) => document.elementFromPoint(x!, y!)?.closest("article.case")?.id,
      [second.x + second.width / 2, second.y + second.height / 2],
    );
    expect(top).toBe("case-touren");
  });

  for (const size of [
    { width: 320, height: 568 },
    { width: 390, height: 844 },
    { width: 768, height: 1024 },
  ]) {
    test(`all cards look alike at ${size.width} px`, async ({ page }) => {
      await page.setViewportSize(size);
      const cards = await page.locator("article.case").evaluateAll((items) =>
        items.map((item) => {
          const height = (selector: string) =>
            Math.round(item.querySelector<HTMLElement>(selector)!.offsetHeight);
          const text = item.querySelector<HTMLElement>(".preview")!;
          const actions = item.querySelector<HTMLElement>(":scope > div > .links")!;
          return {
            card: Math.round((item as HTMLElement).offsetHeight),
            medium: height(":scope > .media"),
            title: height("h3"),
            text: text.offsetHeight,
            lines: text.offsetHeight / parseFloat(getComputedStyle(text).lineHeight),
            // The text never reaches the actions, and these share one line.
            free: actions.offsetTop - text.offsetTop - text.offsetHeight >= 0,
            fits: actions.scrollWidth <= actions.clientWidth + 1,
          };
        }),
      );
      expect(cards).toHaveLength(7);
      expect(cards[0]!.lines).toBeGreaterThanOrEqual(2);
      expect(Math.abs(cards[0]!.lines - Math.round(cards[0]!.lines))).toBeLessThan(0.05);
      for (const one of cards) {
        expect(one).toEqual(cards[0]);
        expect(one.free && one.fits).toBe(true);
      }
    });
  }

  test("a card arrives complete and the scroll restyles only the cards", async ({ page }) => {
    // The content of the cards further down is there before they slide in, nothing fades in late.
    const opacities = await page
      .locator("article.case > .media, article.case h3, article.case .preview")
      .evaluateAll((items) => items.map((item) => getComputedStyle(item).opacity));
    expect(new Set(opacities)).toEqual(new Set(["1"]));
    // Progress values that inherit would restyle every element of all cards on each frame.
    await rest(page, 2);
    const written = await page
      .locator("[data-gallery], [data-gallery] .media")
      .evaluateAll((items) =>
        items.map((item) => (item as HTMLElement).style.getPropertyValue("--p")),
      );
    expect(new Set(written)).toEqual(new Set([""]));
    const inner = await card(page, 1)
      .locator("h3")
      .evaluate((title) => getComputedStyle(title).getPropertyValue("--past").trim());
    expect(inner).toBe("0");
  });

  test("covered cards are only drawn at their upper edge", async ({ page }) => {
    await rest(page, 5);
    const states = await page.locator("article.case").evaluateAll((cards) =>
      cards.map((item) => ({
        covered: item.hasAttribute("data-covered"),
        cut: getComputedStyle(item).clipPath !== "none",
      })),
    );
    // Five cards lie under the sixth; the resting one and the next one are drawn in full.
    expect(states.map((state) => state.covered)).toEqual([
      true,
      true,
      true,
      true,
      true,
      false,
      false,
    ]);
    for (const state of states) expect(state.cut).toBe(state.covered);
    await rest(page, 0);
    await expect(page.locator("article.case[data-covered]")).toHaveCount(0);
  });

  test("a tap on a card opens the whole project", async ({ page }) => {
    await rest(page, 1);
    // The card itself is compact.
    await expect(page.locator("#case-touren > div > dl")).toBeHidden();
    await page.locator("#case-touren .preview i").tap();
    const dialog = page.getByRole("dialog", { name: /^Touren-Automatisierung für ein/ });
    await expect(dialog).toBeVisible();
    await expect(dialog.locator(".browser")).toBeVisible();
    await expect(dialog.locator("dt:visible")).toHaveText([
      "Rolle",
      "Aufgabe",
      "Ablauf",
      "Planung",
      "Grundsatz",
      "Qualität",
      "Stand",
      "Stack",
    ]);
    await expect(dialog.getByRole("link", { name: /^Quellcode/ })).toBeVisible();
    await dialog.getByRole("button", { name: "schließen" }).click();
    await expect(dialog).toBeHidden();

    // The button opens the same dialog; the live ticker brings its other texts along.
    await rest(page, 0);
    await page.locator("#case-live-ticker .details").tap();
    const ticker = page.getByRole("dialog");
    await expect(ticker.getByRole("heading", { name: "So habe ich es gebaut" })).toBeVisible();
    await expect(ticker.getByRole("heading", { name: "Ergebnis" })).toBeVisible();
    await expect(ticker.getByRole("link", { name: /^Live-Demo/ })).toBeVisible();
  });

  test("marking text on a card does not open the details", async ({ page }) => {
    await rest(page, 1);
    await page.locator("#case-touren h3").evaluate((title: HTMLElement) => {
      window.getSelection()!.selectAllChildren(title);
      title.click();
    });
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await page.locator("#case-touren h3").evaluate((title: HTMLElement) => {
      window.getSelection()!.removeAllRanges();
      title.click();
    });
    await expect(page.getByRole("dialog")).toBeVisible();
  });

  test("a link on a card does not open the details", async ({ page, context }) => {
    await context.route(/github\.com/, (route) => route.fulfill({ body: "ok" }));
    await rest(page, 1);
    const popup = context.waitForEvent("page");
    await page.locator("#case-touren > div > .links > a").tap();
    await (await popup).close();
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  test("keyboard focus brings a covered card back", async ({ page }) => {
    await rest(page, 3);
    await page.locator("#case-agenten .details").focus();
    await page.keyboard.press("Shift+Tab");
    const focused = page.locator("#case-touren > div > .links > a");
    await expect(focused).toBeFocused();
    const visible = () =>
      focused.evaluate((el) => {
        const box = el.getBoundingClientRect();
        const hit = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
        return el.contains(hit);
      });
    await expect.poll(visible).toBe(true);
  });

  test("the filter shortens the pile", async ({ page }) => {
    const height = () =>
      page.locator(".gallery-rail").evaluate((el) => el.getBoundingClientRect().height);
    const full = await height();
    await page
      .getByRole("group", { name: "Projekte filtern" })
      .getByRole("button", { name: "websites" })
      .tap();
    await expect(page.locator("article.case:visible")).toHaveCount(3);
    expect(await height()).toBeLessThan(full / 2);
  });
});

test("with reduced motion the cards on a phone are compact but do not pile up", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  await page.goto("/de#projekte");
  await expect(page.locator("#case-touren")).toHaveCSS("position", "relative");
  await page.locator("#case-touren .details").tap();
  await expect(page.getByRole("dialog").getByText("Grundsatz")).toBeVisible();
  await context.close();
});
