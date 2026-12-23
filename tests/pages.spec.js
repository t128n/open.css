import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { pages } from "./pages.js";

for (const path of pages) {
  for (const colorScheme of ["dark", "light"]) {
    test(`${path} has no accessibility violations in ${colorScheme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      await page.goto(path);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.flatMap((v) => v.nodes.map((n) => `${v.id}: ${n.target}`))).toEqual([]);
    });
  }

  for (const width of [320, 768, 1280]) {
    test(`${path} does not scroll sideways at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(path);
      const scrolled = await page.evaluate(() => {
        window.scrollTo(1000, 0);
        return window.scrollX;
      });
      expect(scrolled).toBe(0);
    });
  }

  test(`${path} has working local links and no classes`, async ({ page, request }) => {
    await page.goto(path);
    await expect(page.locator("[class]")).toHaveCount(0);

    const links = await page
      .locator("a[href], link[href]")
      .evaluateAll((elements) => elements.map((element) => element.href));
    const local = new Set(
      links.filter((link) => new URL(link).origin === new URL(page.url()).origin),
    );
    for (const link of local) {
      const { hash } = new URL(link);
      const response = await request.get(link);
      expect(response.status(), link).toBe(200);
      if (hash) expect(await response.text(), link).toContain(`id="${hash.slice(1)}"`);
    }
  });
}
