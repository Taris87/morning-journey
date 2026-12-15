import { expect, test } from "@playwright/test";

test.describe("projects and hero workflow", () => {
  test.use({ viewport: { width: 1440, height: 900 }, hasTouch: true });

  test("seven case studies, numbered by their order", async ({ page }) => {
    await page.goto("/de#projekte");
    await expect(
      page.getByRole("heading", { level: 2, name: "Was ich gebaut habe." }),
    ).toBeVisible();
    const cases = page.locator("#projekte article.case");
    expect(await cases.evaluateAll((items) => items.map((item) => item.id))).toEqual([
      "case-live-ticker",
      "case-touren",
      "case-agenten",
      "case-casecobra",
      "case-blockhaus",
      "case-vital",
      "case-bewerbung",
    ]);
    await expect(cases.locator(".cid")).toHaveText([
      "01 · Kundenprojekt · Praxisphase",
      "02 · Kundenprojekt · Logistik",
      "03 · Eigenes Projekt · KI-Agenten",
      "04 · Full-Stack · E-Commerce",
      "05 · Website · Eigener Entwurf",
      "06 · Landingpage · Kundenprojekt",
      "07 · Eigenes Projekt · Web-App",
    ]);
  });

  test("the tours show the planning screenshot and only a source code link", async ({ page }) => {
    await page.goto("/de#projekte");
    const tours = page.locator("#case-touren");
    // A soft hyphen lets the long word break cleanly on narrow screens.
    await expect(tours.getByRole("heading", { level: 3 })).toHaveText(
      "Touren-Automatisierung für ein Transport­unternehmen",
    );
    const shot = tours.getByRole("img", {
      name: /^Planung für ein Testfahrzeug: links die Touren/,
    });
    await shot.scrollIntoViewIfNeeded();
    await expect(shot).toBeVisible();
    await expect(shot).toHaveJSProperty("complete", true);
    expect(await shot.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
    await expect(tours.locator(".browser .bar")).toContainText("localhost:8001/planung");
    await expect(tours.locator(".media .shot small")).toHaveText("Protomaps © OpenStreetMap");
    const links = tours.locator("a");
    await expect(links).toHaveCount(1);
    await expect(links).toHaveAttribute("href", "https://github.com/Taris87/dispo-assistent");
    await expect(links).toHaveAttribute("rel", "noopener noreferrer");
    await expect(links).toHaveText("Quellcode");
    await expect(tours.locator("dt")).toContainText(["Planung", "Stand"]);
    await expect(tours.locator(".stack li")).toContainText(["GraphHopper", "MapLibre GL JS"]);
    // The card shows a part of the tall screenshot, the details show all of it.
    // With the keyboard: the gallery may still glide when the button comes into view.
    await tours.locator(".details").focus();
    await page.keyboard.press("Enter");
    const whole = page.getByRole("dialog").locator(".case-whole");
    await whole.scrollIntoViewIfNeeded();
    await expect(whole).toHaveJSProperty("complete", true);
    const box = (await whole.boundingBox())!;
    expect(box.height / box.width).toBeGreaterThan(1.7);
    await page.keyboard.press("Escape");
  });

  test("the live ticker shows its workflow, keeps its process log and links to the public showcase", async ({
    page,
  }) => {
    await page.goto("/de#projekte");
    const ticker = page.locator("#case-live-ticker");
    await expect(
      ticker.locator(".media").getByRole("img", { name: /^Ablauf in n8n/ }),
    ).toBeVisible();
    await expect(ticker.locator(".browser .bar")).toContainText("n8n-live-ticker-dataflow");
    await expect(ticker.locator(".media .log li")).toHaveCount(6);
    const demo = ticker.getByRole("link", { name: /^Live-Demo:/ });
    const code = ticker.getByRole("link", { name: /^Quellcode:/ });
    await expect(demo).toHaveAttribute(
      "href",
      "https://taris87.github.io/n8n-live-ticker-dataflow/",
    );
    await expect(code).toHaveAttribute(
      "href",
      "https://github.com/Taris87/n8n-live-ticker-dataflow",
    );
    for (const link of [demo, code]) {
      await expect(link).toHaveAttribute("target", "_blank");
      await expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }
    await expect(ticker.locator("dt")).toContainText(["Ablauf", "Einblick"]);
  });

  test("the agent systems show an illustration, their flow and no links", async ({ page }) => {
    await page.goto("/de#projekte");
    const agents = page.locator("#case-agenten");
    await expect(agents.getByRole("img", { name: /^Illustration: / })).toBeVisible();
    // No drawn browser bar: it is not a screenshot.
    await expect(agents.locator(".browser .bar")).toHaveCount(0);
    const flow = agents.locator("figure.flow");
    await expect(flow.locator("figcaption")).toContainText("website-projekt.flow");
    // The steps are real text: they are the text alternative of the drawing.
    await expect(flow.locator("li b")).toHaveText([
      "Auftrag",
      "Drei Entwürfe",
      "Wahl",
      "Umsetzung",
      "Prüfung",
      "Pull Request",
    ]);
    await expect(agents.locator("a")).toHaveCount(0);
  });

  test("this application shows the real screenshot of its first world", async ({ page }) => {
    await page.goto("/de#projekte");
    const own = page.locator("#case-bewerbung");
    const shot = own.getByRole("img", {
      name: "Erste Welt der digitalen Bewerbung mit Name, Einleitung und Welten-Leiste",
    });
    await shot.scrollIntoViewIfNeeded();
    await expect(shot).toBeVisible();
    await expect(own.locator("a")).toHaveCount(0);
  });

  test("the hero workflow leads from learning to the job and marks the current step", async ({
    page,
  }) => {
    await page.goto("/de#inhalt");
    const flow = page.locator("[data-workflow]");
    await expect(flow.locator(".wf-head")).toContainText("bewerbung.workflow");
    await expect(flow.locator(".node b")).toHaveText([
      "Umschulung",
      "Praxisphase",
      "Projekte",
      "Diese Bewerbung",
      "Kennenlernen",
      "Ihr Team",
    ]);
    const current = flow.locator('.node[aria-current="step"]');
    await expect(current).toHaveCount(1);
    await expect(current).toHaveAttribute("data-state", "current");
    await expect(current).toContainText("Sie sind hier");
    await expect(flow.locator('.node[data-state="open"]')).toContainText("Ihr Team");
    await expect(flow.locator('.node[data-state="open"]')).toHaveCSS("border-top-style", "dashed");
  });

  test("the skills show the stack in three labelled layers", async ({ page }) => {
    await page.goto("/de#kenntnisse");
    const layers = page.getByRole("list", { name: "Tech-Stack in drei Ebenen" });
    await expect(layers).toBeVisible();
    const items = layers.locator(":scope > li");
    expect(await items.evaluateAll((list) => list.map((item) => item.dataset.layer))).toEqual([
      "ui",
      "logic",
      "data",
    ]);
    await expect(items.locator("h3")).toHaveText(["Oberfläche", "Logik", "Daten"]);
    await expect(items.nth(2)).toContainText("PostGIS");
    await expect(page.locator("#kenntnisse .skills")).toContainText("FastAPI");
    const ai = page.locator("#kenntnisse .skills .card").filter({ hasText: "ai engineering" });
    await expect(ai.locator("li").first()).toHaveText("Agentic Coding");
  });
});
