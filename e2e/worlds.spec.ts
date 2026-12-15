import { expect, test } from "@playwright/test";

const ORDER = ["weg", "nachweise", "praxis", "projekte", "kenntnisse", "profil", "kontakt"];

const WORLD_PARTS = [
  ["start", "weg", "nachweise"],
  ["praxis"],
  ["projekte", "kenntnisse"],
  ["profil"],
  ["kontakt"],
];

test.describe("five worlds", () => {
  test.use({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true });

  test("navigation and page follow the order of the worlds", async ({ page }) => {
    await page.goto("/de");
    const links = page.locator(".mainnav a");
    expect(await links.evaluateAll((items) => items.map((item) => item.dataset.section))).toEqual(
      ORDER,
    );
    expect(
      await links.evaluateAll((items) =>
        items.map((item) => item.querySelector("span")!.textContent),
      ),
    ).toEqual(["01", "02", "03", "04", "05", "06", "07"]);
    // The section heads carry the same numbers.
    for (const [index, id] of ORDER.entries()) {
      await expect(page.locator(`#${id} .path`).first()).toContainText(
        String(index + 1).padStart(2, "0"),
      );
    }
    expect(
      await page.locator("main section[id]").evaluateAll((sections) => sections.map((s) => s.id)),
    ).toEqual(["start", ...ORDER]);
  });

  test("groups the sections into five world containers", async ({ page }) => {
    await page.goto("/de");
    const worlds = page.locator("main > [data-world]");
    await expect(worlds).toHaveCount(5);
    expect(await worlds.evaluateAll((items) => items.map((item) => item.dataset.world))).toEqual([
      "1",
      "2",
      "3",
      "4",
      "5",
    ]);
    for (const [index, parts] of WORLD_PARTS.entries()) {
      const ids = await worlds
        .nth(index)
        .locator("section[id]")
        .evaluateAll((sections) => sections.map((section) => section.id));
      expect(ids, `world ${index + 1}`).toEqual(parts);
    }
  });

  test("key facts and CV sit in the profile, the reference quotes in the practice section", async ({
    page,
  }) => {
    await page.goto("/de#profil");
    await expect(page.locator("#start .facts, #start [data-placeholder='cv-file']")).toHaveCount(0);
    await expect(page.locator("#profil .facts > div")).toHaveCount(4);
    await expect(page.locator("#profil").getByText("Lebenslauf (PDF)")).toBeVisible();
    await expect(page.locator("#praxis .voice")).toHaveCount(3);
    await expect(page.locator("#profil .voice")).toHaveCount(0);
  });

  test("header indicator and world bar follow the current world", async ({ page }) => {
    await page.goto("/de");
    const html = page.locator("html");
    const indicator = page.locator("header .world-ind");
    const links = page.locator(".world-bar a");
    await expect(html).toHaveAttribute("data-world", "1");
    await expect(indicator).toBeVisible();
    await expect(indicator).toHaveText("Welt 1 von 5 · Lernen");
    // Purely visual: hidden from assistive technology, nothing announced.
    await expect(indicator).toHaveAttribute("aria-hidden", "true");
    await expect(page.locator("header [aria-live]")).toHaveCount(0);

    await expect(page.getByRole("navigation", { name: "Die fünf Welten" })).toBeVisible();
    await expect(links).toHaveCount(5);
    expect(
      await links.evaluateAll((items) => items.map((item) => item.getAttribute("href"))),
    ).toEqual(["#start", "#praxis", "#projekte", "#profil", "#kontakt"]);
    await expect(links).toHaveText([
      "01 Lernen",
      "02 Anwenden",
      "03 Bauen",
      "04 Bewerben",
      "05 Job",
    ]);
    await expect(links.first()).toHaveAttribute("aria-current", "step");

    await links.nth(2).click();
    await expect(page).toHaveURL(/#projekte$/);
    await expect(html).toHaveAttribute("data-world", "3");
    await expect(indicator).toHaveText("Welt 3 von 5 · Bauen");
    await expect(links.nth(2)).toHaveAttribute("aria-current", "step");
    await expect(links.first()).not.toHaveAttribute("aria-current");
  });

  test("the English version names the worlds in English", async ({ page }) => {
    await page.goto("/en#kontakt");
    await expect(page.locator("html")).toHaveAttribute("data-world", "5");
    await expect(page.locator("header .world-ind")).toHaveText("World 5 of 5 · Job");
    await expect(page.locator(".world-bar a")).toHaveText([
      "01 Learn",
      "02 Practise",
      "03 Build",
      "04 Apply",
      "05 Job",
    ]);
  });

  test("worlds 2 to 5 open with a gate and their introduction", async ({ page }) => {
    await page.goto("/de");
    const gates = page.locator("main > [data-world] > .world-gate:first-child");
    await expect(gates).toHaveCount(4);
    expect(await gates.evaluateAll((items) => items.map((item) => item.dataset.worldGate))).toEqual(
      ["2", "3", "4", "5"],
    );
    const second = gates.first();
    await expect(second.locator(".world-gate-kicker")).toHaveText("Welt 2 von 5 · Anwenden");
    await expect(second.locator(".world-gate-name")).toHaveText("Anwenden");
    await expect(second.locator(".world-gate-intro")).toHaveText(
      "1.170 Stunden Praxis mit n8n, lokalen Sprachmodellen und Schnittstellen. Und was Arbeitgeber über mich schreiben.",
    );
  });

  test("at 320 px the indicator sits beside the language switch", async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 320, height: 700 },
      hasTouch: true,
      isMobile: true,
    });
    const page = await context.newPage();
    await page.goto("/de");
    await expect(page.locator("html")).toHaveAttribute("data-world", "1");
    const indicator = (await page.locator("header .world-ind").boundingBox())!;
    const language = (await page.locator("header .tools").boundingBox())!;
    expect(indicator.x).toBeGreaterThanOrEqual(0);
    expect(indicator.x + indicator.width).toBeLessThan(language.x);
    // The world bar scrolls inside itself, never the page.
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      ),
    ).toBeLessThanOrEqual(0);
    await context.close();
  });
});

test("in the monitor the indicator stays clear of the navigation", async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 1000, height: 549 } });
  const page = await context.newPage();
  await page.goto("/de/monitor");
  await expect(page.locator("html")).toHaveAttribute("data-world", "1");
  const indicator = (await page.locator("header .world-ind").boundingBox())!;
  const nav = (await page.locator("header .mainnav").boundingBox())!;
  const header = (await page.locator("header.topbar").boundingBox())!;
  expect(indicator.width).toBeGreaterThan(0);
  expect(indicator.x + indicator.width).toBeLessThan(nav.x);
  expect(indicator.y + indicator.height).toBeLessThanOrEqual(header.y + header.height);
  await context.close();
});

test("without JavaScript the first world rests behind the page", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 375, height: 812 },
    javaScriptEnabled: false,
  });
  const page = await context.newPage();
  await page.goto("/de");
  await expect(page.locator("html")).not.toHaveAttribute("data-world", /./);
  await expect(page.locator('[data-world-scene="1"]')).toBeVisible();
  await expect(page.locator('[data-world-scene="2"]')).toBeHidden();
  // The indicator keeps its place but shows nothing that could go stale.
  await expect(page.locator("header .world-ind")).toHaveCSS("visibility", "hidden");
  await expect(page.locator(".world-bar a").first()).toHaveAttribute("aria-current", "step");
  await context.close();
});

test("only the page preloads the photo of the first world, not the monitor in the desk scene", async ({
  request,
}) => {
  const preloads = async (path: string) => {
    const html = await (await request.get(path)).text();
    return (html.match(/<link[^>]*rel="preload"[^>]*as="image"[^>]*>/g) ?? []).filter((link) =>
      link.includes("hero-backdrop"),
    ).length;
  };
  expect(await preloads("/de")).toBe(1);
  // The frame reuses the copy the page has loaded; a preload there would wait unused.
  expect(await preloads("/de/monitor")).toBe(0);
});

test("the photos of the worlds are brighter on a phone than on a desktop", async ({ browser }) => {
  const haze = async (width: number, isMobile: boolean) => {
    const context = await browser.newContext({ viewport: { width, height: 844 }, isMobile });
    const page = await context.newPage();
    await page.goto("/de#inhalt");
    const values = await page
      .locator(".world-scene")
      .evaluateAll((scenes) =>
        scenes.map((scene) => Number(getComputedStyle(scene).getPropertyValue("--world-dim"))),
      );
    await context.close();
    return values;
  };
  const phone = await haze(390, true);
  const desktop = await haze(1440, false);
  expect(phone).toHaveLength(5);
  phone.forEach((value, index) => {
    expect(value).toBeLessThanOrEqual(0.55);
    expect(desktop[index]).toBeGreaterThanOrEqual(0.82);
  });
});

test("the world bar stays visible until it leaves the screen", async ({ browser }) => {
  for (const size of [
    { width: 390, height: 844 },
    { width: 1440, height: 900 },
  ]) {
    const context = await browser.newContext({ viewport: size, isMobile: size.width < 900 });
    const page = await context.newPage();
    await page.goto("/de#inhalt");
    await expect(page.locator("html")).toHaveClass(/sc-on/, { timeout: 20_000 });
    const bar = page.locator(".world-bar");
    // Its middle at a third of the screen: on the way out, but still fully there.
    await bar.evaluate((element) => {
      const box = element.getBoundingClientRect();
      window.scrollTo(0, box.top + box.height / 2 + window.scrollY - window.innerHeight / 3);
    });
    const opacity = () =>
      bar.evaluate((element) => {
        let value = 1;
        for (let node: Element | null = element; node; node = node.parentElement)
          value *= Number(getComputedStyle(node).opacity);
        return value;
      });
    // The load animation of the hero may still run when the page has just been scrolled.
    await page.waitForTimeout(900);
    await expect.poll(opacity, { message: `${size.width}px` }).toBeGreaterThan(0.95);
    await context.close();
  }
});

test("only phones load the glowing lines of the worlds", async ({ browser }) => {
  for (const { width, isMobile } of [
    { width: 390, isMobile: true },
    { width: 1440, isMobile: false },
  ]) {
    const context = await browser.newContext({ viewport: { width, height: 844 }, isMobile });
    const page = await context.newPage();
    const loaded: string[] = [];
    page.on("request", (request) => {
      if (request.url().includes("neon-")) loaded.push(request.url());
    });
    await page.goto("/de#inhalt");
    await expect(page.locator("html")).toHaveClass(/sc-on/, { timeout: 20_000 });
    await page.waitForTimeout(1000);
    expect(loaded.length > 0, `${width}px`).toBe(isMobile);
    await context.close();
  }
});

test("on phones the accent glows like the lines in the photos", async ({ browser }) => {
  const look = async (width: number, isMobile: boolean) => {
    const context = await browser.newContext({ viewport: { width, height: 844 }, isMobile });
    const page = await context.newPage();
    await page.goto("/de#inhalt");
    const values = await page.evaluate(() => {
      const commit = document.querySelector(".commit:not(.old)")!;
      const date = getComputedStyle(commit.querySelector("time")!);
      return {
        colour: date.color,
        text: date.textShadow !== "none",
        line: getComputedStyle(commit, "::after").boxShadow !== "none",
      };
    });
    await context.close();
    return values;
  };
  expect(await look(390, true)).toEqual({ colour: "rgb(201, 251, 107)", text: true, line: true });
  // Desktops keep their calm green.
  expect(await look(1440, false)).toEqual({
    colour: "rgb(182, 240, 106)",
    text: false,
    line: false,
  });
});
