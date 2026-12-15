import { expect, test, type Page } from "@playwright/test";

const PHONE = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };
const DESKTOP = { viewport: { width: 1440, height: 900 } };

const portrait = (page: Page) =>
  page.getByRole("button", { name: "Porträt von Steven Cleveland vergrößern" });
const photo = (page: Page) => page.getByRole("dialog", { name: "Porträt von Steven Cleveland" });

/** Distance of the large photo from the middle of the screen, and its width. */
const place = (page: Page) =>
  page.locator(".photo-card").evaluate((card) => {
    const box = card.getBoundingClientRect();
    return {
      off: Math.hypot(
        box.left + box.width / 2 - window.innerWidth / 2,
        box.top + box.height / 2 - window.innerHeight / 2,
      ),
      width: box.width,
    };
  });

for (const [name, options] of [
  ["a phone", PHONE],
  ["a desktop", DESKTOP],
] as const) {
  test(`on ${name} the portrait flies to the middle and back`, async ({ browser }) => {
    const context = await browser.newContext(options);
    const page = await context.newPage();
    await page.goto("/de#inhalt");
    await expect(page.locator("html")).toHaveClass(/sc-on/, { timeout: 20_000 });
    const thumb = (await portrait(page).boundingBox())!;

    // The flight starts exactly where the small photo is.
    const start = await portrait(page).evaluate((button: HTMLButtonElement) => {
      // A real tap or click focuses the button first.
      button.focus();
      button.click();
      const card = document.querySelector(".photo-card")!;
      const flight = card.getAnimations()[0]!;
      flight.pause();
      flight.currentTime = 0;
      const box = card.getBoundingClientRect();
      flight.play();
      return { x: box.x, y: box.y, width: box.width };
    });
    expect(Math.abs(start.x - thumb.x)).toBeLessThan(2);
    expect(Math.abs(start.y - thumb.y)).toBeLessThan(2);
    expect(Math.abs(start.width - thumb.width)).toBeLessThan(2);
    await expect(portrait(page).locator("img")).toHaveCSS("visibility", "hidden");

    // It ends in the middle, several times as large and inside the screen.
    await expect(photo(page)).toBeVisible();
    await expect.poll(async () => (await place(page)).off).toBeLessThan(1);
    const { width } = await place(page);
    expect(width).toBeGreaterThan(thumb.width * 3);
    expect(width).toBeLessThan(options.viewport.width * 0.8);
    await expect(page.locator(".photo-card img")).toHaveJSProperty("complete", true);

    // A click on the photo sends it back; the small one is there again and has the focus.
    await page.locator(".photo-card").click({ position: { x: 40, y: 40 } });
    await expect(photo(page)).toBeHidden();
    await expect(portrait(page).locator("img")).toHaveCSS("visibility", "visible");
    await expect(portrait(page)).toBeFocused();
    await context.close();
  });
}

test("the large portrait opens and closes with the keyboard", async ({ page }) => {
  await page.goto("/de#inhalt");
  await portrait(page).focus();
  await page.keyboard.press("Enter");
  await expect(photo(page)).toBeVisible();
  await expect(page.getByRole("button", { name: "Foto schließen" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(photo(page)).toBeHidden();
  await expect(portrait(page)).toBeFocused();
  // And once more with the button.
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: "Foto schließen" }).click();
  await expect(photo(page)).toBeHidden();
});

test("with reduced motion the portrait appears without a flight", async ({ browser }) => {
  const context = await browser.newContext({ ...DESKTOP, reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto("/de#inhalt");
  const flights = await portrait(page).evaluate((button: HTMLButtonElement) => {
    button.click();
    return document.querySelector(".photo-card")!.getAnimations().length;
  });
  expect(flights).toBe(0);
  expect((await place(page)).off).toBeLessThan(1);
  await page.keyboard.press("Escape");
  await expect(photo(page)).toBeHidden();
  await context.close();
});
