import { expect, test, type Page } from "@playwright/test";

const PROJECTS = [
  "live-ticker",
  "touren",
  "agenten",
  "casecobra",
  "blockhaus",
  "vital",
  "bewerbung",
];
const root = (page: Page) => page.locator(".journey");

async function open(page: Page, hash = "") {
  await page.goto(`/de/journey${hash}`);
  await expect(root(page)).toHaveAttribute("data-motion", "");
}

/** Opacity of an element as the visitor sees it, including everything around it. */
const visible = (page: Page, selector: string) =>
  page
    .locator(selector)
    .first()
    .evaluate((element) => {
      let opacity = 1;
      for (let at: Element | null = element; at; at = at.parentElement)
        opacity *= Number(getComputedStyle(at).opacity);
      return opacity;
    });

test.describe("journey", () => {
  test("a click switches on the light in the hall", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await open(page);
    const hall = page.locator("#halle");
    await expect(hall).not.toHaveAttribute("data-lit");
    await expect(page.getByText("machen Sie Licht")).toBeVisible();
    await page.mouse.click(900, 620);
    await expect(hall).toHaveAttribute("data-lit", "");
    await expect(page.locator("[data-clock-face]")).toHaveText("05:11");
    expect(errors).toEqual([]);
  });

  test("the timetable leads to a station and back again", async ({ page }) => {
    await open(page);
    for (const [name, id, face] of [
      [/09:00/, "tisch", "09:00"],
      [/07:38/, "casecobra", /^07:4/],
      [/05:20/, "presse", /^05:3/],
    ] as const) {
      await page.getByRole("button", { name: "Fahrplan" }).click();
      await page.getByRole("dialog").getByRole("link", { name }).click();
      await expect(root(page)).toHaveAttribute("data-station", id);
      await expect(page.locator("[data-clock-face]")).toHaveText(face);
      await expect.poll(() => visible(page, `#${id} h2`)).toBeGreaterThan(0.9);
    }
  });

  test("the departure board takes the visitor to a project", async ({ page }) => {
    await open(page, "#bahnsteig");
    await page.getByRole("link", { name: "07:46 Bernd’s Blockhaus" }).click();
    await expect(root(page)).toHaveAttribute("data-station", "blockhaus");
    await expect(page.locator("#blockhaus-title")).toBeFocused();
  });

  test("the picture falls apart around the pointer and closes again", async ({ page }) => {
    await open(page, "#touren");
    const view = page.locator("#touren [data-pixels]");
    // Scrolling opens the part with the real screenshot; a little earlier the picture is whole.
    await page.evaluate(() => scrollBy({ top: -0.06 * 14.6 * innerHeight, behavior: "instant" }));
    await expect(view).not.toHaveAttribute("data-pixelated");
    const box = (await view.boundingBox())!;
    await page.mouse.move(box.x + box.width * 0.7, box.y + box.height * 0.5);
    await expect(view).toHaveAttribute("data-pixelated", "");
    const hole = () =>
      view.locator("canvas").evaluate((canvas: HTMLCanvasElement) => {
        const pixels = canvas
          .getContext("2d")!
          .getImageData(canvas.width * 0.7 - 20, canvas.height * 0.5 - 20, 40, 40).data;
        return pixels.filter((value, index) => index % 4 === 3 && value < 60).length;
      });
    await expect.poll(hole).toBeGreaterThan(300);
    await page.mouse.move(5, 5);
    await expect(view).not.toHaveAttribute("data-pixelated");
  });

  test("scrolling shows the real project without a pointer", async ({ page }) => {
    await open(page, "#blockhaus");
    await expect(page.locator("#blockhaus [data-pixels]")).toHaveAttribute("data-pixelated", "");
    await expect(
      page.getByAltText("Startseite von Bernd’s Blockhaus mit Fotocollage"),
    ).toBeVisible();
  });

  test("a click of the mouse wheel becomes a soft move", async ({ page }) => {
    await open(page, "#presse");
    await page.mouse.move(600, 400);
    await page.evaluate(() => {
      const places = [scrollY];
      const look = () => {
        places.push(scrollY);
        requestAnimationFrame(look);
      };
      requestAnimationFrame(look);
      Object.assign(window, { places });
    });
    await page.mouse.wheel(0, 100);
    const read = () => page.evaluate(() => (window as unknown as { places: number[] }).places);
    await expect.poll(async () => (await read()).at(-1)! - (await read())[0]!).toBeGreaterThan(70);
    const places = await read();
    const steps = places.slice(1).map((place, index) => place - places[index]!);
    expect(Math.max(...steps)).toBeLessThan(30);
    expect(steps.filter((step) => step > 0).length).toBeGreaterThan(8);

    // A link takes over at once, the wheel does not pull the page back.
    await page.mouse.wheel(0, 400);
    await page.evaluate(() => (location.hash = "#tisch"));
    await expect(root(page)).toHaveAttribute("data-station", "tisch");
  });

  test("a film leads from one station to the next and back", async ({ page }) => {
    await open(page);
    const film = page.locator(".j-to-boarding canvas");
    /** Brightness on the left half, where the train comes in. */
    const light = () =>
      film.evaluate((canvas: HTMLCanvasElement) => {
        const { data } = canvas.getContext("2d")!.getImageData(100, 100, 300, 300);
        return data.reduce((sum, value, index) => (index % 4 === 3 ? sum : sum + value), 0);
      });
    const goTo = (share: number) =>
      page.evaluate((at) => {
        const track = document.querySelector<HTMLElement>(".j-to-boarding")!;
        const top = track.getBoundingClientRect().top + scrollY;
        scrollTo({ top: top + (track.offsetHeight - innerHeight) * at, behavior: "instant" });
      }, share);
    await goTo(0.1);
    await expect(film).toHaveAttribute("data-ready", "");
    const platform = await light();
    await goTo(0.35);
    await expect.poll(async () => (await light()) / platform).toBeLessThan(0.6);
    await goTo(0.1);
    await expect.poll(async () => (await light()) / platform).toBeGreaterThan(0.95);
  });

  test("without a decoder the journey fades from picture to picture", async ({ page }) => {
    await page.addInitScript(() => Reflect.deleteProperty(window, "VideoDecoder"));
    const films: string[] = [];
    page.on("request", (request) => {
      if (request.url().endsWith(".bin")) films.push(request.url());
    });
    await open(page, "#bahnsteig");
    await expect(root(page)).toHaveAttribute("data-stills", "");
    await expect.poll(() => visible(page, ".j-board")).toBeGreaterThan(0.9);
    expect(films).toEqual([]);
  });

  test("on a phone the window and the words of a project share the screen", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page, "#casecobra");
    await expect(page.locator("#casecobra-title")).toBeInViewport();
    await expect(page.locator("#casecobra").getByRole("link", { name: "Demo" })).toBeInViewport();
    const view = (await page.locator("#casecobra .j-view").boundingBox())!;
    expect(view.height).toBeGreaterThan(300);
  });

  test("the colour of a button reaches for the pointer", async ({ page }) => {
    await open(page, "#tisch");
    const button = page.getByRole("link", { name: "Gespräch vereinbaren" });
    await expect.poll(() => visible(page, ".j-table")).toBeGreaterThan(0.9);
    const box = (await button.boundingBox())!;
    const drop = button.locator("[data-drop]").last();
    await page.mouse.move(box.x + box.width / 2, box.y - 60);
    await expect(button).toHaveAttribute("data-near", "");
    await expect
      .poll(() => drop.evaluate((element) => new DOMMatrix(getComputedStyle(element).transform).f))
      .toBeLessThan(-40);
    await page.mouse.move(5, 5);
    await expect(button).not.toHaveAttribute("data-near");
  });

  test("the agents wait for the approval", async ({ page }) => {
    await open(page, "#agenten");
    const button = page.getByRole("button", { name: "Freigeben" });
    await expect(button).toHaveAttribute("aria-pressed", "false");
    await button.click();
    await expect(page.locator("#agenten")).toHaveAttribute("data-state", "released");
    await expect(page.getByRole("button", { name: /Freigegeben/ })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  test("the Tab key reaches every project and brings it on stage", async ({ page }) => {
    test.slow();
    await open(page, "#bahnsteig");
    await page.locator(".j-board a").last().focus();
    const reached = new Set<string>();
    for (let step = 0; step < 34 && reached.size < PROJECTS.length; step += 1) {
      await page.keyboard.press("Tab");
      const project = await page.evaluate(
        () => document.activeElement?.closest<HTMLElement>("[data-project]")?.dataset.project ?? "",
      );
      if (!project || reached.has(project)) continue;
      reached.add(project);
      await expect
        .poll(() => visible(page, `[data-project="${project}"] .j-panel`))
        .toBeGreaterThan(0.9);
    }
    expect([...reached]).toEqual(PROJECTS);
  });

  test("details open in a dialog and Escape closes it", async ({ page }) => {
    await open(page, "#live-ticker");
    const button = page.getByRole("button", { name: "Mehr erfahren: Live-Ticker" });
    await button.click();
    const dialog = page.getByRole("dialog", {
      name: "Automatischer Live-Ticker aus Zeiteinträgen",
    });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("heading", { name: "So habe ich es gebaut" })).toBeAttached();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(button).toBeFocused();
  });

  test("every document and all skills of the application are there", async ({ page }) => {
    await open(page);
    await expect(page.locator(".j-floors li")).toHaveCount(9);
    await expect(page.locator(".j-skills li")).toHaveCount(46);
    await expect(page.locator(".j-posts li")).toHaveCount(12);
    await expect(page.locator("[data-project]")).toHaveCount(PROJECTS.length);
  });

  for (const [width, height] of [
    [360, 740],
    [390, 844],
    [768, 1024],
    [1024, 700],
    [1920, 1080],
  ] as const)
    test(`nothing sticks out sideways at ${width} × ${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page);
      for (const id of [
        "presse",
        "strasse",
        "bahnsteig",
        "casecobra",
        "stadt",
        "aufzug",
        "tuer",
        "tisch",
      ]) {
        await page.evaluate((hash) => (location.hash = hash), `#${id}`);
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
          id,
        ).toBeLessThanOrEqual(0);
      }
    });
});

test.describe("journey with reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("is a plain page with everything in it and without the film", async ({ page }) => {
    const films: string[] = [];
    page.on("request", (request) => {
      if (request.url().endsWith(".bin")) films.push(request.url());
    });
    await page.goto("/de/journey");
    await expect(root(page)).not.toHaveAttribute("data-motion");
    for (const heading of ["Kein Lkw soll leer fahren", "Nach oben geht es mit Nachweisen."]) {
      const title = page.getByRole("heading", { name: heading });
      await title.scrollIntoViewIfNeeded();
      await expect(title).toBeInViewport();
    }
    await expect.poll(() => visible(page, "#stadt .j-practice li:last-child")).toBe(1);
    expect(films).toEqual([]);
  });
});
