import { expect, test, type Page } from "@playwright/test";

// Desktop with a fine pointer: the desk scene is the start view.
test.use({ viewport: { width: 1440, height: 900 }, hasTouch: false, isMobile: false });

/** Records every phase <html data-mode-motion> passes through, from the first script on. */
async function recordCamera(page: Page) {
  await page.addInitScript(() => {
    const phases: string[] = [];
    (window as unknown as { __phases: string[] }).__phases = phases;
    // The root element does not exist yet at this point, so the document is observed.
    new MutationObserver(() => {
      const phase = document.documentElement.dataset.modeMotion;
      if (phase && phases[phases.length - 1] !== phase) phases.push(phase);
    }).observe(document, {
      subtree: true,
      attributes: true,
      attributeFilter: ["data-mode-motion"],
    });
  });
}

const cameraPhases = (page: Page) =>
  page.evaluate(() => (window as unknown as { __phases: string[] }).__phases);
const cameraAtRest = (page: Page) =>
  page.evaluate(() => document.documentElement.dataset.modeMotion ?? "");

/** The light switch: the whole dark scene. */
const lightSwitch = (page: Page) =>
  page.getByRole("button", { name: "Licht und Rechner einschalten" });

test("desk scene is the start view and embeds the monitor route", async ({ page }) => {
  await page.goto("/de");
  await expect(page.locator("html")).toHaveAttribute("data-mode", "showcase");
  await expect(page.locator("#showcase-home")).toBeVisible();
  await expect(page.locator("main#inhalt")).toBeHidden();
  const frame = page.locator("iframe.monitor-frame");
  await expect(frame).toHaveAttribute("src", "/de/monitor");
  await expect(page.frameLocator("iframe.monitor-frame").locator("h1")).toContainText("Steven");
});

test("hit areas scroll the monitor to the section and focus its heading", async ({ page }) => {
  await page.goto("/de");
  await sceneReady(page);
  const inner = page.frameLocator("iframe.monitor-frame");
  await expect(inner.locator("#praxis-title")).toBeAttached();
  const frame = page.frame({ url: /\/de\/monitor$/ });
  expect(frame).not.toBeNull();

  await page.getByRole("button", { name: "Praxis öffnen" }).click();
  await expect.poll(() => frame!.evaluate(() => document.activeElement?.id)).toBe("praxis-title");
  await expect
    .poll(() =>
      frame!.evaluate(() => document.getElementById("praxis")!.getBoundingClientRect().top),
    )
    .toBeLessThan(80);
  // The outer page does not move.
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

test("each hit area lies over its navigation entry in the monitor", async ({ page }) => {
  await page.goto("/de");
  await expect(page.frameLocator("iframe.monitor-frame").locator(".mainnav a")).toHaveCount(7);
  const frame = page.frame({ url: /\/de\/monitor$/ });
  const hits = await page.$$eval(".monitor-nav-hit", (buttons) =>
    buttons.map((button) => ({
      target: button.getAttribute("data-target"),
      left: (button as HTMLElement).offsetLeft,
      width: (button as HTMLElement).offsetWidth,
    })),
  );
  const links = await frame!.$$eval(".mainnav a", (anchors) =>
    anchors.map((anchor) => {
      const rect = anchor.getBoundingClientRect();
      return { target: anchor.getAttribute("data-section"), center: rect.left + rect.width / 2 };
    }),
  );
  const navLeft = await frame!.evaluate(
    () => document.querySelector(".mainnav")!.getBoundingClientRect().left,
  );
  expect(hits.map((hit) => hit.target)).toEqual(links.map((link) => link.target));
  hits.forEach((hit, index) => {
    const center = links[index]!.center - navLeft;
    expect(center).toBeGreaterThan(hit.left);
    expect(center).toBeLessThan(hit.left + hit.width);
  });
});

test("foreign or invalid messages are ignored by the monitor", async ({ page }) => {
  await page.goto("/de");
  await expect(page.frameLocator("iframe.monitor-frame").locator("#kontakt")).toBeAttached();
  const frame = page.frame({ url: /\/de\/monitor$/ });
  // Invalid target from the parent, valid target from the frame itself.
  await page.evaluate(() => {
    const target =
      document.querySelector<HTMLIFrameElement>("iframe.monitor-frame")!.contentWindow!;
    target.postMessage({ type: "portfolio-navigate", target: "datenschutz" }, location.origin);
    target.postMessage({ type: "portfolio-navigate", target: "../x" }, location.origin);
  });
  await frame!.evaluate(() =>
    window.postMessage({ type: "portfolio-navigate", target: "kontakt" }, location.origin),
  );
  await page.waitForTimeout(400);
  expect(await frame!.evaluate(() => window.scrollY)).toBe(0);
});

// The one button of the scene; its accessible name starts with the visible label.
const DIRECT = /^Direkt zur Bewerbung/;

test("the lit scene keeps only brand, language link, one button and the scroll hint", async ({
  page,
}) => {
  await page.goto("/de");
  const scene = page.locator("#showcase-home");
  await lightSwitch(page).click();
  await expect(scene.locator("button:not(.monitor-nav-hit)")).toHaveCount(1);
  await expect(page.getByRole("button", { name: DIRECT })).toHaveAccessibleName(
    "Direkt zur Bewerbung, ohne Kamerafahrt",
  );
  // No link to the old portfolio or anywhere else outside the page.
  await expect(scene.locator("a")).toHaveCount(2);
  await expect(scene.locator('a[target="_blank"]')).toHaveCount(0);
  await expect(scene.locator(".showcase-lang")).toContainText("DE · EN");
  await expect(scene.locator(".showcase-hint")).toContainText("Scrollen und eintreten");
  await expect(scene.locator(".showcase-hint .sr-only")).toHaveText(
    "Scrollen, Pfeil nach unten, Bild ab, Leertaste oder Wischen öffnet die Bewerbung im Monitor.",
  );
  // The hint sits centred below the monitor, the button in the bottom right corner.
  const hint = await scene.locator(".showcase-hint").boundingBox();
  const button = await page.getByRole("button", { name: DIRECT }).boundingBox();
  expect(Math.abs(hint!.x + hint!.width / 2 - 720)).toBeLessThan(2);
  expect(button!.x + button!.width).toBeGreaterThan(1300);
  expect(button!.y + button!.height).toBeGreaterThan(820);
});

test("open application, back to the scene and forward again", async ({ page }) => {
  await page.goto("/de");
  await page.getByRole("button", { name: DIRECT }).click();
  await expect(page).toHaveURL(/#inhalt$/);
  await expect(page.locator("main#inhalt")).toBeVisible();
  await expect(page.locator("#showcase-home")).toBeHidden();

  await page.goBack();
  await expect(page.locator("#showcase-home")).toBeVisible();
  await page.goForward();
  await expect(page.locator("main#inhalt")).toBeVisible();

  await page.getByRole("button", { name: "Zur Monitor-Startseite wechseln" }).click();
  await expect(page.locator("#showcase-home")).toBeVisible();
  await expect(page.getByRole("button", { name: DIRECT })).toBeFocused();
});

test("deep link opens the application directly", async ({ page }) => {
  await page.goto("/de#projekte");
  await expect(page.locator("#showcase-home")).toBeHidden();
  await expect(page.getByRole("heading", { name: "Was ich gebaut habe." })).toBeInViewport();
});

test("scene language link loads the scene in English", async ({ page }) => {
  await page.goto("/de");
  await page.locator(".showcase-language").click();
  await expect(page).toHaveURL(/\/en$/);
  await expect(page.locator("#showcase-home")).toBeVisible();
  await expect(page.locator("iframe.monitor-frame")).toHaveAttribute("src", "/en/monitor");
  await expect(page.getByRole("button", { name: /^Go straight to the application/ })).toBeVisible();
  // Same order "DE · EN", now German is the link (its name continues for screen readers).
  await expect(page.locator(".showcase-lang")).toContainText(/^DE.* · EN$/);
  await expect(page.locator(".showcase-language")).toHaveAccessibleName(/^DE/);
});

test("scene links are named after their visible text and the photo uses a modern format", async ({
  page,
}) => {
  await page.goto("/de");
  await expect(page.locator(".showcase-brand")).toHaveAccessibleName(/^SC/);
  await expect(page.locator(".showcase-language")).toHaveAccessibleName(/^EN/);
  const scene = page.locator("img.showcase-scene");
  await expect
    .poll(() => scene.evaluate((img: HTMLImageElement) => img.currentSrc))
    .toMatch(/\.(avif|webp)$/);
});

test("the room is dark until a click switches on the lamp and the computer, which loads", async ({
  page,
}) => {
  await page.goto("/de");
  const stage = page.locator(".scene-stage");
  const hint = page.locator(".showcase-hint");
  await expect(lightSwitch(page)).toBeVisible();
  await expect(hint).toContainText("Klicken und Licht anschalten");
  // Nothing happens by itself; whoever is in a hurry has the direct way from the start.
  await page.waitForTimeout(1500);
  await expect(stage).toHaveAttribute("data-power", "off");
  await expect(page.locator(".scene-mark-lamp")).toBeVisible();
  await expect(page.getByRole("button", { name: DIRECT })).toBeVisible();

  // Anywhere in the scene, here on the desk.
  await page.mouse.click(900, 700);
  await expect(stage).toHaveAttribute("data-power", "boot");
  await expect(page.locator(".monitor-loading")).toHaveCSS("opacity", "1");
  await expect(page.locator(".monitor-loading")).toContainText("bewerbung wird geladen");
  await expect(stage).toHaveAttribute("data-power", "on", { timeout: 8000 });
  await expect(page.locator(".monitor-loading")).toHaveCSS("opacity", "0");
  await expect(page.locator(".monitor-frame")).toHaveCSS("opacity", "1");
  await expect(lightSwitch(page)).toHaveCount(0);
  await expect(page.locator(".scene-marks")).toHaveCount(0);
  await expect(hint).toContainText("Scrollen und eintreten");
});

test("the light switch works with the keyboard", async ({ page }) => {
  await page.goto("/de");
  await lightSwitch(page).focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".scene-stage")).toHaveAttribute("data-power", "on", { timeout: 8000 });
  await expect(page.locator("#showcase-home")).toBeVisible();
});

test("the lights come on and every layer of the photo uses a modern format", async ({ page }) => {
  await page.goto("/de");
  await lightSwitch(page).click();
  const stage = page.locator(".scene-stage");
  await expect(stage).toHaveAttribute("data-power", "on", { timeout: 8000 });
  await expect(stage).not.toHaveClass(/is-intro/);
  await expect(page.locator(".scene-night")).toHaveCSS("opacity", "0");
  for (const layer of ["foreground", "night"]) {
    await expect
      .poll(() =>
        page.locator(`.scene-${layer} img`).evaluate((img: HTMLImageElement) => img.currentSrc),
      )
      .toMatch(new RegExp(`/scene/desk-${layer}\\.(avif|webp)$`));
  }
});

// The camera move into the monitor belongs to the scroll entry; the button goes straight in.
test("the button opens the application directly and the camera moves back out", async ({
  page,
}) => {
  await recordCamera(page);
  await page.goto("/de");
  // Straight from the dark room.
  await expect(lightSwitch(page)).toBeVisible();
  await page.getByRole("button", { name: DIRECT }).click();
  await expect(page.locator("main#inhalt")).toBeVisible();
  await expect(page).toHaveURL(/#inhalt$/);
  expect(await cameraPhases(page)).toEqual([]);
  await expect(page.locator(".app-shell .brand")).toBeFocused();

  await page.getByRole("button", { name: "Zur Monitor-Startseite wechseln" }).click();
  await expect(page.locator("#showcase-home")).toBeVisible();
  await expect.poll(() => cameraAtRest(page)).toBe("");
  expect(await cameraPhases(page)).toEqual(["out-start", "out"]);
  // Whoever went in from the dark finds the room lit on the way back.
  await expect(page.locator(".scene-stage")).toHaveAttribute("data-power", "on");
  await expect(lightSwitch(page)).toHaveCount(0);
  // The camera is back in its resting position.
  await expect(page.locator(".showcase-room")).not.toHaveClass(/is-zooming/);
  expect(await page.locator(".showcase-room").evaluate((room) => room.style.transform)).toBe("");
});

test("the lamp switches on at once, without flickering, and the monitor still starts up", async ({
  page,
}) => {
  // Opacity of the night layer at every change of the lights, read in the same task.
  await page.addInitScript(() => {
    const log: string[] = [];
    (window as unknown as { __power: string[] }).__power = log;
    new MutationObserver(() => {
      const stage = document.querySelector<HTMLElement>(".scene-stage");
      const night = document.querySelector(".scene-night");
      const power = stage?.dataset.power;
      if (!stage || !night || !power) return;
      const entry = `${power}:${getComputedStyle(night).opacity}`;
      if (log[log.length - 1] !== entry) log.push(entry);
    }).observe(document, { subtree: true, attributes: true, attributeFilter: ["data-power"] });
  });
  await page.goto("/de");
  await lightSwitch(page).click();
  await expect(page.locator(".scene-stage")).toHaveClass(/is-intro/, { timeout: 8000 });
  await expect(page.locator(".monitor-boot")).toHaveCSS("animation-name", "scene-monitor-boot");
  await expect(page.locator(".scene-stage")).not.toHaveClass(/is-intro/);
  const power = await page.evaluate(() => (window as unknown as { __power: string[] }).__power);
  // Dark, then the room is lit in one step (no intermediate opacity), then the monitor starts
  // with its loading screen and shows the application.
  expect(power).toEqual(["lamp:0", "boot:0", "on:0"]);
  expect(
    await page
      .locator(".scene-night")
      .evaluate((night) =>
        night.getAnimations().map((item) => (item as CSSAnimation).animationName),
      ),
  ).toEqual([]);
});

test("the photo fills the window edge to edge and the monitor stays in view", async ({
  browser,
}) => {
  for (const [width, height] of [
    [1440, 900],
    [1280, 720],
    [1366, 768],
    [1920, 1080],
    [2560, 1440],
  ] as const) {
    const context = await browser.newContext({ viewport: { width, height } });
    const page = await context.newPage();
    await page.goto("/de");
    await sceneReady(page);
    const stage = (await page.locator(".scene-stage").boundingBox())!;
    expect(stage.x, `${width}×${height}`).toBeLessThanOrEqual(0.5);
    expect(stage.y, `${width}×${height}`).toBeLessThanOrEqual(0.5);
    expect(stage.x + stage.width, `${width}×${height}`).toBeGreaterThanOrEqual(width - 0.5);
    expect(stage.y + stage.height, `${width}×${height}`).toBeGreaterThanOrEqual(height - 0.5);
    // The projected monitor (with its header and hit areas) lies completely inside the window.
    for (const selector of [".monitor-plane", ".monitor-nav-hitarea"]) {
      const box = (await page.locator(selector).boundingBox())!;
      expect(box.x, `${selector} ${width}×${height}`).toBeGreaterThan(0);
      expect(box.y, `${selector} ${width}×${height}`).toBeGreaterThan(0);
      expect(box.x + box.width).toBeLessThan(width);
      expect(box.y + box.height).toBeLessThan(height);
    }
    await context.close();
  }
});

/** Switches the light on and resolves once the monitor shows the application. */
async function sceneReady(page: Page) {
  await lightSwitch(page).click();
  await expect(page.locator(".scene-stage")).toHaveAttribute("data-power", "on", {
    timeout: 8000,
  });
}

test.describe("scroll entry", () => {
  test("a turn of the wheel flies into the monitor once and the application starts at its top", async ({
    page,
  }) => {
    await recordCamera(page);
    // Every wheel event: was a camera move running, and did the page keep it from scrolling?
    await page.addInitScript(() => {
      const wheels: { moving: boolean; prevented: boolean }[] = [];
      (window as unknown as { __wheels: typeof wheels }).__wheels = wheels;
      window.addEventListener(
        "wheel",
        (event) => {
          const moving = document.documentElement.hasAttribute("data-mode-motion");
          // Read after every other listener has run.
          setTimeout(() => wheels.push({ moving, prevented: event.defaultPrevented }));
        },
        { passive: true },
      );
    });
    await page.goto("/de");
    await sceneReady(page);
    const history = await page.evaluate(() => window.history.length);
    // Over the desk, below the monitor; a whole gesture of several wheel events.
    await page.mouse.move(720, 760);
    for (let step = 0; step < 8; step += 1) {
      await page.mouse.wheel(0, 120);
      await page.waitForTimeout(40);
    }
    await expect(page.locator("main#inhalt")).toBeVisible();
    await expect(page).toHaveURL(/#inhalt$/);
    await expect.poll(() => cameraAtRest(page)).toBe("");
    expect(await cameraPhases(page)).toEqual(["in", "settle"]);
    expect(await page.evaluate(() => window.history.length)).toBe(history + 1);
    await expect(page.locator(".app-shell .brand")).toBeFocused();
    await page.waitForTimeout(400);
    const wheels = await page.evaluate(
      () => (window as unknown as { __wheels: { moving: boolean; prevented: boolean }[] }).__wheels,
    );
    expect(wheels).toHaveLength(8);
    // The first event and everything during the camera move are swallowed ...
    expect(wheels[0]!.prevented).toBe(true);
    for (const wheel of wheels.filter((item) => item.moving)) expect(wheel.prevented).toBe(true);
    // ... so the application moved only by turns that came after it (none on an idle machine;
    // under heavy test load the eight synthetic turns can spread over more than two seconds).
    const free = wheels.filter((item) => !item.prevented).length;
    expect(await page.evaluate(() => window.scrollY)).toBe(free * 120);
  });

  test("the wheel over the monitor enters as well instead of scrolling the monitor", async ({
    page,
  }) => {
    await recordCamera(page);
    await page.goto("/de");
    await sceneReady(page);
    await expect(page.frameLocator("iframe.monitor-frame").locator("h1")).toContainText("Steven");
    const monitor = (await page.locator(".monitor-plane").boundingBox())!;
    await page.mouse.move(monitor.x + monitor.width / 2, monitor.y + monitor.height / 2);
    await page.mouse.wheel(0, 150);
    await expect(page.locator("main#inhalt")).toBeVisible();
    await expect.poll(() => cameraAtRest(page)).toBe("");
    expect(await cameraPhases(page)).toEqual(["in", "settle"]);
  });

  for (const key of ["ArrowDown", "PageDown", "Space"]) {
    test(`${key} enters with the camera move`, async ({ page }) => {
      await recordCamera(page);
      await page.goto("/de");
      await sceneReady(page);
      await page.keyboard.press(key);
      await expect(page.locator("main#inhalt")).toBeVisible();
      await expect.poll(() => cameraAtRest(page)).toBe("");
      expect(await cameraPhases(page)).toEqual(["in", "settle"]);
      expect(await page.evaluate(() => window.scrollY)).toBe(0);
    });
  }

  test("Space on the focused button activates the button (no camera move)", async ({ page }) => {
    await recordCamera(page);
    await page.goto("/de");
    await sceneReady(page);
    await page.getByRole("button", { name: DIRECT }).focus();
    await page.keyboard.press("Space");
    await expect(page.locator("main#inhalt")).toBeVisible();
    await page.waitForTimeout(300);
    expect(await cameraPhases(page)).toEqual([]);
  });

  test("modifier keys and scrolling up leave the scene alone", async ({ page }) => {
    await recordCamera(page);
    await page.goto("/de");
    await sceneReady(page);
    await page.mouse.move(720, 760);
    await page.mouse.wheel(0, -200);
    await page.keyboard.press("Shift+Space");
    await page.keyboard.press("Shift+ArrowDown");
    await page.keyboard.press("Alt+PageDown");
    await page.keyboard.press("ArrowUp");
    await page.waitForTimeout(500);
    await expect(page.locator("#showcase-home")).toBeVisible();
    expect(await cameraPhases(page)).toEqual([]);
  });

  test("in the dark the first scroll gesture switches the light on, the next one enters", async ({
    page,
  }) => {
    await recordCamera(page);
    await page.goto("/de");
    await expect(lightSwitch(page)).toBeVisible();
    await page.mouse.move(720, 760);
    for (let step = 0; step < 5; step += 1) await page.mouse.wheel(0, 60);
    await expect(page.locator(".scene-stage")).toHaveAttribute("data-power", "boot");
    // The rest of the gesture, and impatient turns, do not skip the starting computer.
    await page.mouse.wheel(0, 60);
    await expect(page.locator(".scene-stage")).toHaveAttribute("data-power", "on", {
      timeout: 8000,
    });
    await expect(page.locator("#showcase-home")).toBeVisible();
    expect(await cameraPhases(page)).toEqual([]);
    await expect(page.locator(".scene-stage")).not.toHaveClass(/is-intro/);
    await page.mouse.wheel(0, 120);
    await expect(page.locator("main#inhalt")).toBeVisible();
    expect(await cameraPhases(page)).toContain("in");
  });

  test("scrolling after the click skips the starting computer and enters", async ({ page }) => {
    await recordCamera(page);
    await page.goto("/de");
    await lightSwitch(page).click();
    await expect(page.locator(".scene-stage")).toHaveClass(/is-intro/, { timeout: 8000 });
    await page.mouse.move(720, 760);
    await page.mouse.wheel(0, 120);
    await expect(page.locator("main#inhalt")).toBeVisible();
    await expect(page.locator(".scene-stage")).toHaveAttribute("data-power", "on");
    await expect(page.locator(".scene-stage")).not.toHaveClass(/is-intro/);
    expect(await cameraPhases(page)).toContain("in");
  });

  test("after returning to the scene the next scroll enters again", async ({ page }) => {
    await page.goto("/de");
    await sceneReady(page);
    await page.keyboard.press("PageDown");
    await expect(page.locator("main#inhalt")).toBeVisible();
    await page.getByRole("button", { name: "Zur Monitor-Startseite wechseln" }).click();
    await expect(page.locator("#showcase-home")).toBeVisible();
    await expect.poll(() => cameraAtRest(page)).toBe("");
    await page.keyboard.press("ArrowDown");
    await expect(page.locator("main#inhalt")).toBeVisible();
  });
});

test.describe("with reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("the scroll entry switches at once, without the camera move", async ({ page }) => {
    await recordCamera(page);
    await page.goto("/de");
    await expect(page.locator(".scene-stage")).toHaveAttribute("data-power", "on");
    await page.mouse.move(720, 760);
    await page.mouse.wheel(0, 120);
    await expect(page.locator("main#inhalt")).toBeVisible();
    await expect(page).toHaveURL(/#inhalt$/);
    expect(await cameraPhases(page)).toEqual([]);
  });

  test("the scene is lit at once and switches without a camera move", async ({ page }) => {
    await recordCamera(page);
    await page.goto("/de");
    const stage = page.locator(".scene-stage");
    await expect(stage).toHaveAttribute("data-power", "on");
    await expect(stage).not.toHaveClass(/is-intro|is-steaming/);
    await expect(lightSwitch(page)).toHaveCount(0);
    await page.mouse.move(300, 300);
    await page.mouse.move(1100, 600);
    expect(await stage.evaluate((element) => element.style.getPropertyValue("--px"))).toBe("");

    await page.getByRole("button", { name: DIRECT }).click();
    await expect(page.locator("main#inhalt")).toBeVisible();
    await page.getByRole("button", { name: "Zur Monitor-Startseite wechseln" }).click();
    await expect(page.locator("#showcase-home")).toBeVisible();
    expect(await cameraPhases(page)).toEqual([]);
  });
});
