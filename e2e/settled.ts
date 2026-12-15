import { expect, type Page } from "@playwright/test";

/**
 * Waits until the page has loaded, is hydrated and had time for late requests and errors.
 * Playwright's "networkidle" sometimes never fires on the image-heavy pages although every
 * request has finished, so the tests do not rely on it.
 */
export async function settled(page: Page) {
  await page.waitForLoadState("load");
  await expect(page.locator("html")).toHaveClass(/sc-on/, { timeout: 20_000 });
  await page.waitForTimeout(1500);
}
