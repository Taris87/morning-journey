import { expect, test, type Page } from "@playwright/test";
import { settled } from "./settled";

test.describe("application on a phone", () => {
  test.use({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true });

  test("shows the application directly and never loads the monitor route", async ({ page }) => {
    const monitorRequests: string[] = [];
    page.on("request", (request) => {
      if (/\/monitor|\/scene\//.test(request.url())) monitorRequests.push(request.url());
    });
    await page.goto("/de");
    await expect(page.locator("#showcase-home")).toBeHidden();
    await expect(page.locator("main#inhalt")).toBeVisible();
    await settled(page);
    expect(monitorRequests).toEqual([]);
  });

  test("the scrollable navigation row jumps to a section", async ({ page }) => {
    await page.goto("/de");
    await page
      .locator(".mainnav")
      .getByRole("link", { name: /Nachweise/ })
      .click();
    await expect(page).toHaveURL(/#nachweise$/);
    await expect
      .poll(() => page.locator("#nachweise").evaluate((el) => el.getBoundingClientRect().top), {
        timeout: 10_000,
      })
      .toBeLessThan(140);
  });

  test("language switch keeps the section anchor and starts the new page there", async ({
    page,
  }) => {
    await page.goto("/de#kenntnisse");
    await page.getByRole("link", { name: "Switch to English" }).click();
    await expect(page).toHaveURL(/\/en#kenntnisse$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByRole("heading", { name: "Tools and fundamentals." })).toBeInViewport();
  });

  test("language switch without anchor starts the new page at the top", async ({ page }) => {
    await page.goto("/de");
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.getByRole("link", { name: "Switch to English" }).click();
    await expect(page).toHaveURL(/\/en$/);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  });
});

test.describe("interactive parts", () => {
  test.use({ viewport: { width: 1440, height: 900 }, hasTouch: true });

  test("project filter shows only matching projects and announces the count", async ({ page }) => {
    await page.goto("/de#projekte");
    // A click before hydration would reach a button without its handler; under parallel test load
    // hydration can finish after the load event.
    await expect(page.locator("html")).toHaveClass(/sc-on/, { timeout: 20_000 });
    const group = page.getByRole("group", { name: "Projekte filtern" });
    await group.getByRole("button", { name: "lernprojekte" }).click();
    await expect(group.getByRole("button", { name: "lernprojekte" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(page.locator("#projekte [data-cat]:visible")).toHaveCount(3);
    await expect(page.locator("#mini-myportfolio")).toBeVisible();
    await expect(page.locator("#case-casecobra")).toBeHidden();
    await expect(page.locator("#projekte [aria-live]")).toHaveText("3 Projekte angezeigt");
    await group.getByRole("button", { name: "websites" }).click();
    await expect(page.locator("#projekte [data-cat]:visible")).toHaveCount(3);
    await expect(page.locator("#case-blockhaus")).toBeVisible();
    await expect(page.locator("#case-vital")).toBeVisible();
    await expect(page.locator("#case-bewerbung")).toBeVisible();
    await group.getByRole("button", { name: "ki-systeme" }).click();
    await expect(page.locator("#projekte [data-cat]:visible")).toHaveCount(1);
    await expect(page.locator("#case-agenten")).toBeVisible();
    await group.getByRole("button", { name: "alle" }).click();
    await expect(page.locator("#projekte [data-cat]:visible")).toHaveCount(13);
  });

  test("dialog opens, closes with Escape and returns focus", async ({ page }) => {
    await page.goto("/de#profil");
    const trigger = page.getByRole("button", { name: "Profil und Prüfungsstatus" });
    await trigger.click();
    const dialog = page.getByRole("dialog", { name: "Profil und Prüfungsstatus" });
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test("career details expand inline", async ({ page }) => {
    await page.goto("/de#weg");
    const button = page
      .locator("li.commit", { hasText: "Trainee Java-Softwareentwickler" })
      .locator("button.more");
    await button.click();
    await expect(button).toHaveAttribute("aria-expanded", "true");
    await expect(page.getByText("Java-Akademie mit Schwerpunkt Java Enterprise.")).toBeVisible();
  });

  // The application is always dark; the toggle lives on in the legal pages only.
  test("theme toggle on the legal pages switches between light and dark", async ({ browser }) => {
    const context = await browser.newContext({ colorScheme: "light", hasTouch: true });
    const page = await context.newPage();
    await page.goto("/de/impressum");
    const toggle = page.getByRole("button", { name: "Dunkles Farbschema aktivieren" });
    await toggle.click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(
      page.getByRole("button", { name: "Helles Farbschema aktivieren" }),
    ).toHaveAttribute("aria-pressed", "true");
    await context.close();
  });
});

test.describe("colour scheme", () => {
  const background = (page: Page) =>
    page.evaluate(() => getComputedStyle(document.body).backgroundColor);

  for (const path of ["/de", "/en"]) {
    test(`${path} stays dark under a light system scheme and offers no toggle`, async ({
      browser,
    }) => {
      const context = await browser.newContext({
        viewport: { width: 375, height: 812 },
        colorScheme: "light",
      });
      const page = await context.newPage();
      await page.goto(path);
      expect(await background(page)).toBe("rgb(11, 15, 17)");
      expect(
        await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme),
      ).toBe("dark");
      await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", "#0b0f11");
      await expect(page.locator('meta[name="color-scheme"]')).toHaveAttribute("content", "dark");
      await expect(page.locator("[data-theme-toggle]")).toHaveCount(0);
      await context.close();
    });
  }

  test("the legal pages keep following the system", async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 375, height: 812 },
      colorScheme: "light",
    });
    const page = await context.newPage();
    await page.goto("/de");
    expect(await background(page)).toBe("rgb(11, 15, 17)");
    // The footer link is a client-side navigation within the same root layout.
    await page.locator("footer").getByRole("link", { name: "Impressum", exact: true }).click();
    await expect(page).toHaveURL(/\/de\/impressum$/);
    await expect.poll(() => background(page)).toBe("rgb(244, 239, 230)");
    await expect(page.locator("[data-theme-toggle]")).toHaveCount(1);
    await page
      .locator("header .mainnav")
      .getByRole("link", { name: /Kontakt/ })
      .click();
    await expect(page).toHaveURL(/\/de#kontakt$/);
    await expect.poll(() => background(page)).toBe("rgb(11, 15, 17)");
    await context.close();
  });
});
