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
const STATIONS = [
  "halle",
  "presse",
  "tor",
  "strasse",
  "bahnsteig",
  ...PROJECTS,
  "stadt",
  "aufzug",
  "tuer",
  "tisch",
];
const root = (page: Page) => page.locator(".journey");

/** Puts a silent worker in the place of the painter. */
const replacePainter = (page: Page, script: string) =>
  page.addInitScript((source) => {
    const Original = window.Worker;
    window.Worker = class extends Original {
      constructor() {
        super(URL.createObjectURL(new Blob([source])));
      }
    };
  }, script);

/** Opens the page for everything that happens in front of the film, so without painting it. */
async function open(page: Page, hash = "") {
  await replacePainter(page, "onmessage = () => {}");
  await page.goto(`/de/journey${hash}`);
  await expect(root(page)).toHaveAttribute("data-motion", "");
}

/** Opens the page and waits until the first picture of the film stands. */
async function openFilm(page: Page, hash = "") {
  await page.goto(`/de/journey${hash}`);
  await expect(root(page)).toHaveAttribute("data-film", "", { timeout: 20_000 });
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

/** Scrolls to a share of a station, or of the way to it ("to-lift"). */
const goTo = (page: Page, name: string, share: number) =>
  page.evaluate(
    ([id, at]) => {
      const track =
        document.getElementById(id) ?? document.querySelector<HTMLElement>(`[data-scene="${id}"]`)!;
      const top = track.getBoundingClientRect().top + scrollY;
      scrollTo({ top: top + (track.offsetHeight - innerHeight) * at, behavior: "instant" });
    },
    [name, share] as const,
  );

/** Mean colour of a part of the film, given in shares of the window. */
const colour = (page: Page, left: number, top: number, width: number, height: number) =>
  page.evaluate(
    ([x, y, w, h]) => {
      const film = document.querySelector<HTMLCanvasElement>(".j-film canvas")!;
      const copy = new OffscreenCanvas(40, 40).getContext("2d")!;
      const { width: fw, height: fh } = film;
      copy.drawImage(film, x * fw, y * fh, w * fw, h * fh, 0, 0, 40, 40);
      const { data } = copy.getImageData(0, 0, 40, 40);
      const sum = [0, 0, 0];
      data.forEach((value, index) => index % 4 < 3 && (sum[index % 4]! += value / 1600));
      return sum.map(Math.round);
    },
    [left, top, width, height] as const,
  );
const light = async (...place: Parameters<typeof colour>) =>
  (await colour(...place)).reduce((a, b) => a + b, 0);

test.describe("journey", () => {
  test("a click switches on the light in the hall", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await openFilm(page);
    await expect(page.getByText("machen Sie Licht")).toBeVisible();
    const dark = await light(page, 0, 0.1, 1, 0.8);
    await page.mouse.click(900, 620);
    await expect(page.locator("#halle")).toHaveAttribute("data-state", "lit");
    await expect.poll(() => light(page, 0, 0.1, 1, 0.8)).toBeGreaterThan(dark * 1.15);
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

  test("the film follows the scrolling forwards and backwards", async ({ page }) => {
    await openFilm(page);
    // The street lies behind the glass of the lift, and then the sky.
    await goTo(page, "aufzug", 0.03);
    const street = await expect
      .poll(() => light(page, 0.3, 0.2, 0.3, 0.2), { timeout: 15_000 })
      .toBeGreaterThan(60)
      .then(() => light(page, 0.3, 0.2, 0.3, 0.2));
    await goTo(page, "aufzug", 0.97);
    await expect
      .poll(() => light(page, 0.3, 0.2, 0.3, 0.2), { timeout: 15_000 })
      .toBeGreaterThan(street * 1.3);
    await goTo(page, "aufzug", 0.03);
    await expect
      .poll(async () => Math.abs((await light(page, 0.3, 0.2, 0.3, 0.2)) / street - 1), {
        timeout: 15_000,
      })
      .toBeLessThan(0.12);
  });

  test("the projects stand on the board that hangs on the platform", async ({ page }) => {
    await openFilm(page, "#bahnsteig");
    const board = page.locator(".j-board");
    await expect.poll(() => visible(page, ".j-board")).toBeGreaterThan(0.9);
    const box = (await board.boundingBox())!;
    const { width, height } = page.viewportSize()!;
    // Around the words lies the black face of the board in the picture.
    const at = [box.x / width, box.y / height, box.width / width, box.height / height] as const;
    await expect.poll(() => light(page, ...at), { timeout: 15_000 }).toBeLessThan(110);
    expect(await light(page, 0.02, 0.35, 0.12, 0.15)).toBeGreaterThan(140);
    await page.getByRole("link", { name: "07:46 Bernd’s Blockhaus" }).click();
    await expect(root(page)).toHaveAttribute("data-station", "blockhaus");
    await expect(page.locator("#blockhaus-title")).toBeFocused();
  });

  test("the flaps of the board fall until the projects stand there", async ({ page }) => {
    await open(page);
    /** Share of points in the last row of the board that carry a letter or a falling flap. */
    const painted = () =>
      page.locator(".j-board canvas").evaluate((element) => {
        const canvas = element as HTMLCanvasElement;
        const height = Math.floor(canvas.height / 7);
        const pen = canvas.getContext("2d")!;
        const { data } = pen.getImageData(0, height * 6, canvas.width, height);
        return data.filter((value, index) => index % 4 === 3 && value > 60).length / data.length;
      });
    expect(await painted()).toBe(0);
    await goTo(page, "bahnsteig", 0.5);
    const seen: number[] = [];
    await expect
      .poll(
        async () => {
          seen.push(await painted());
          // It rattled, and now it stands still and shows something.
          return seen.length > 3 && seen.at(-1)! > 0.01 && new Set(seen.slice(-3)).size === 1;
        },
        { intervals: [60] },
      )
      .toBe(true);
    expect(new Set(seen).size).toBeGreaterThan(3);
  });

  for (const [width, height] of [
    [412, 800],
    [390, 660],
    [375, 553],
    [1375, 983],
  ] as const)
    test(`every note stays in its window at ${width} × ${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page);
      await goTo(page, "stadt", 0.88);
      await expect.poll(() => visible(page, ".j-skills li:last-child")).toBe(1);
      // The notes are still on their way for a moment.
      await page.waitForTimeout(600);
      const outside = await page.evaluate(() => {
        const sheet = document.querySelector(".j-lit")!.getBoundingClientRect();
        // On the smallest screens a note may cover the frame, but never its neighbour.
        const room = innerHeight < 600 ? 1.35 : 1.06;
        return [...document.querySelectorAll(".j-skills li")].flatMap((pane) => {
          const note = pane.querySelector<HTMLElement>(".j-note")!;
          const box = pane.getBoundingClientRect();
          const { offsetWidth: w, offsetHeight: h } = note;
          const fits = w <= box.width * room && h <= box.height && note.scrollWidth <= w + 1;
          const seen = box.left >= 0 && box.right <= innerWidth && box.bottom <= sheet.top + 1;
          return fits && seen ? [] : [note.textContent];
        });
      });
      expect(outside).toEqual([]);
      // Before the way leads into the house, the notes are gone.
      await goTo(page, "stadt", 0.92);
      await expect.poll(() => visible(page, ".j-skills li:last-child")).toBe(0);
      await expect.poll(() => visible(page, ".j-lit")).toBe(0);
    });

  test("the picture of a project stands still while the words are there", async ({ page }) => {
    await openFilm(page, "#touren");
    const slot = page.locator('[data-slot="touren"]');
    const places: string[] = [];
    for (const share of [1.4, 1.5, 1.6]) {
      await goTo(page, "live-ticker", share / PROJECTS.length);
      await expect.poll(() => visible(page, "#touren .j-panel")).toBeGreaterThan(0.9);
      places.push(JSON.stringify(await slot.boundingBox()));
    }
    expect(new Set(places).size).toBe(1);
    // The real screenshot fills its place: the map is bright, the motorway behind it dark.
    const box = (await slot.boundingBox())!;
    const { width, height } = page.viewportSize()!;
    const at = [box.x / width, box.y / height, box.width / width, box.height / height] as const;
    await expect.poll(() => light(page, ...at), { timeout: 15_000 }).toBeGreaterThan(420);
  });

  test("the picture falls apart around the pointer and closes again", async ({ page }) => {
    await openFilm(page);
    const place = [0.6, 0.4, 0.08, 0.1] as const;
    // The project is not open yet here, the window shows the motorway.
    await goTo(page, "live-ticker", 1.21 / PROJECTS.length);
    let calm = 0;
    await expect
      .poll(
        async () => {
          const before = calm;
          calm = await light(page, ...place);
          // After a jump the dark hall stays until the brighter motorway is there.
          return calm > 200 && before === calm;
        },
        { timeout: 15_000, intervals: [700] },
      )
      .toBe(true);
    const { width, height } = page.viewportSize()!;
    await page.mouse.move(width * 0.64, height * 0.45, { steps: 4 });
    await expect
      .poll(async () => Math.abs((await light(page, ...place)) - calm), { timeout: 15_000 })
      .toBeGreaterThan(12);
    await page.mouse.move(width * 0.5, 4);
    await expect
      .poll(async () => Math.abs((await light(page, ...place)) - calm), { timeout: 15_000 })
      .toBeLessThan(6);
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
    await expect.poll(async () => (await read()).at(-1)! - (await read())[0]!).toBeGreaterThan(75);
    const places = await read();
    const steps = places.slice(1).map((place, index) => place - places[index]!);
    expect(Math.max(...steps)).toBeLessThan(30);
    expect(steps.filter((step) => step > 0).length).toBeGreaterThan(8);

    // A link takes over at once, the wheel does not pull the page back.
    await page.mouse.wheel(0, 400);
    await page.evaluate(() => (location.hash = "#tisch"));
    await expect(root(page)).toHaveAttribute("data-station", "tisch");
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

  test("a click shows the whole picture of a project, and it does not come twice", async ({
    page,
  }) => {
    await openFilm(page);
    const slot = page.locator('[data-slot="touren"]');
    await goTo(page, "live-ticker", 1.21 / PROJECTS.length);
    await expect.poll(() => visible(page, "#touren .j-panel")).toBeGreaterThan(0.9);
    const box = (await slot.boundingBox())!;
    const { width, height } = page.viewportSize()!;
    const at = [box.x / width, box.y / height, box.width / width, box.height / height] as const;
    const click = () => page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await expect.poll(() => light(page, ...at), { timeout: 15_000 }).toBeLessThan(300);
    await click();
    await expect.poll(() => light(page, ...at), { timeout: 15_000 }).toBeGreaterThan(420);
    await goTo(page, "live-ticker", 1.5 / PROJECTS.length);
    await expect(slot).toHaveClass(/\bon\b/);
    await expect.poll(() => light(page, ...at), { timeout: 15_000 }).toBeGreaterThan(420);
    await click();
    await page.mouse.move(width / 2, 4);
    await expect.poll(() => light(page, ...at), { timeout: 15_000 }).toBeLessThan(300);
    await goTo(page, "live-ticker", 1.6 / PROJECTS.length);
    await expect(slot).not.toHaveClass(/\bon\b/);
    expect(await light(page, ...at)).toBeLessThan(300);
  });

  test("the lift shows its floor", async ({ page }) => {
    await open(page, "#aufzug");
    const floor = page.locator(".j-buttons [aria-current]");
    await expect(floor).toHaveText("E");
    await expect(page.getByRole("heading", { name: /Nach oben geht es/ })).toBeInViewport();
    // Everything is bright from here on, so the words of the header are dark.
    await expect(root(page)).toHaveAttribute("data-tone", "day");
    for (const [link, text] of [
      ["Etage 4", "4"],
      ["Etage 9", "9"],
    ] as const) {
      await page.getByRole("link", { name: new RegExp(link) }).click();
      await expect(floor).toHaveText(text);
      // The document of this floor stands completely on the screen.
      const rest = await page.locator(`#etage-${text}`).evaluate((level) => {
        const screen = level.closest(".j-levels")!.getBoundingClientRect();
        const words = level.querySelector(".j-words")!.getBoundingClientRect();
        return [words.top - screen.top, screen.bottom - words.bottom].every((room) => room >= 0);
      });
      expect(rest).toBe(true);
    }
  });

  for (const [width, height] of [
    [375, 553],
    [360, 660],
    [390, 844],
    [844, 390],
    [1024, 600],
    [1375, 983],
  ] as const)
    test(`every floor fits on the screen of the lift at ${width} × ${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page, "#aufzug");
      await expect(page.locator(".j-screen")).toHaveClass(/\bon\b/);
      const tight = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>(".j-levels .j-words")].flatMap((words) => {
          // A build without the address of the documents has a note here; visitors get the button.
          const actions = words.querySelector(".j-actions")!;
          if (!actions.querySelector(".j-liquid")) {
            const button = document
              .querySelector(".j-levels .j-liquid")!
              .cloneNode(true) as Element;
            button.querySelector(".j-label")!.textContent = "PDF öffnen";
            actions.querySelector(":scope > :not(a)")!.replaceWith(button);
          }
          const level = words.parentElement!;
          const number = level.querySelector<HTMLElement>(".j-level")!;
          const above = number.offsetTop + number.offsetHeight <= words.offsetTop;
          const used = words.offsetHeight + (above ? number.offsetHeight + 14 : 0);
          const lines = [...words.querySelectorAll(":scope > *")];
          const inside = lines.every(({ scrollWidth, clientWidth, className }) =>
            className ? true : scrollWidth <= clientWidth + 1,
          );
          return used <= level.clientHeight && inside
            ? []
            : [`${words.textContent}: ${used} of ${level.clientHeight}`];
        }),
      );
      expect(tight).toEqual([]);
    });

  test("the portrait is loaded at least as large as it is shown", async ({ browser }) => {
    const page = await browser.newPage({ deviceScaleFactor: 1.25 });
    await open(page, "#tuer");
    const image = page.locator(".j-profile .portrait img");
    await expect(image).toHaveJSProperty("complete", true);
    const { file, shown } = await image.evaluate((img: HTMLImageElement) => ({
      file: Number(new URL(img.currentSrc).searchParams.get("w")),
      shown: img.getBoundingClientRect().width * devicePixelRatio,
    }));
    expect(shown).toBeGreaterThan(90);
    expect(file).toBeGreaterThanOrEqual(shown);
    await page.close();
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
    await expect(page.locator(".j-marks li")).toHaveCount(12);
    await expect(page.locator("[data-project]")).toHaveCount(PROJECTS.length);
  });

  for (const [width, height] of [
    [360, 740],
    [390, 844],
    [768, 1024],
    [1024, 700],
    [1280, 720],
    [1366, 768],
    [1375, 983],
    [1920, 940],
  ] as const)
    test(`the clock covers no words at ${width} × ${height}`, async ({ page }) => {
      test.slow();
      await page.setViewportSize({ width, height });
      await open(page);
      await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important }" });
      const sizes = new Set<string>();
      const covered: string[] = [];
      for (const station of STATIONS.filter((id) => !PROJECTS.slice(1).includes(id)))
        for (let step = 0; step <= 40; step += 1) {
          await goTo(page, station, step / 40);
          await page.evaluate(() => new Promise((done) => setTimeout(done, 40)));
          const found = await page.evaluate(() => {
            const clock = document.querySelector("[data-clock-face]")!.getBoundingClientRect();
            const words: string[] = [];
            const all = document.createTreeWalker(
              document.querySelector("[data-track][data-live]")!,
              NodeFilter.SHOW_TEXT,
            );
            for (let node = all.nextNode(); node; node = all.nextNode()) {
              const parent = node.parentElement!;
              if (!node.textContent!.trim() || parent.closest("dialog, .sr-only, .j-facts-plain"))
                continue;
              let opacity = 1;
              let hidden = false;
              for (let at: Element | null = parent; at; at = at.parentElement) {
                const style = getComputedStyle(at);
                opacity *= Number(style.opacity);
                hidden ||= style.display === "none" || style.visibility === "hidden";
              }
              if (hidden || opacity < 0.2) continue;
              const range = document.createRange();
              range.selectNodeContents(node);
              // On the screen of the lift the words run in and out; it shows only a part of them.
              const screen = parent.closest(".j-levels")?.getBoundingClientRect();
              for (const box of range.getClientRects())
                if (
                  box.right > clock.left + 1 &&
                  box.left < clock.right - 1 &&
                  Math.min(box.bottom, screen?.bottom ?? Infinity) > clock.top + 1 &&
                  Math.max(box.top, screen?.top ?? 0) < clock.bottom - 1
                )
                  words.push(node.textContent!.trim().slice(0, 40));
            }
            return {
              words,
              size: getComputedStyle(document.querySelector("[data-clock-face]")!).fontSize,
              place: `${Math.round(clock.left)},${Math.round(clock.top)}`,
            };
          });
          sizes.add(`${found.size} ${found.place}`);
          for (const word of found.words) covered.push(`${station} ${step * 2.5} %: ${word}`);
        }
      expect(covered).toEqual([]);
      // One size and one place for the whole journey.
      expect([...sizes]).toHaveLength(1);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
      ).toBeLessThanOrEqual(0);
    });

  test("on a phone the window and the words of a project share the screen", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page, "#casecobra");
    await expect(page.locator("#casecobra-title")).toBeInViewport();
    await expect(page.locator("#casecobra").getByRole("link", { name: "Demo" })).toBeInViewport();
    const slot = (await page.locator('[data-slot="casecobra"]').boundingBox())!;
    const title = (await page.locator("#casecobra-title").boundingBox())!;
    expect(slot.width).toBeGreaterThan(300);
    expect(title.y).toBeGreaterThan(slot.y + slot.height);
  });
});

test.describe("plain journey", () => {
  /** Everything stands on a normal page, and no film is fetched. */
  async function checkPlain(page: Page, films: string[]) {
    await expect(root(page)).not.toHaveAttribute("data-motion");
    for (const heading of ["Kein Lkw soll leer fahren", "Nach oben geht es mit Nachweisen."]) {
      const title = page.getByRole("heading", { name: heading });
      await title.scrollIntoViewIfNeeded();
      await expect(title).toBeInViewport();
      await expect.poll(() => title.evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
    }
    await expect.poll(() => visible(page, "#stadt .j-practice li:last-child")).toBe(1);
    await expect(page.locator('[data-slot="vital"] img').first()).toBeVisible();
    expect(films).toEqual([]);
  }
  const watch = (page: Page) => {
    const films: string[] = [];
    page.on("request", (request) => {
      if (request.url().endsWith(".bin")) films.push(request.url());
    });
    return films;
  };

  test("for people who prefer less motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const films = watch(page);
    await page.goto("/de/journey");
    await checkPlain(page, films);
  });

  test("for browsers that cannot play the film", async ({ page }) => {
    await replacePainter(page, 'postMessage({ type: "unable" })');
    const films = watch(page);
    await page.goto("/de/journey");
    await expect(root(page)).toHaveAttribute("data-plain", "");
    await checkPlain(page, films);
  });
});
