// Renders the preview images in assets/. Run `npm run screenshots` after a visual change.
// Install JetBrains Mono first, so the images do not depend on the system font.
import { chromium } from "@playwright/test";

const root = new URL("../", import.meta.url);
const shots = [
  { name: "dashboard", path: "examples/dashboard.html", width: 1040, height: 940 },
  { name: "settings", path: "examples/settings.html", width: 820, height: 890 },
  { name: "article", path: "examples/article.html", width: 720, height: 860 },
];

const browser = await chromium.launch();
for (const colorScheme of ["dark", "light"]) {
  for (const { name, path, width, height } of shots) {
    const page = await browser.newPage({
      viewport: { width, height },
      deviceScaleFactor: 2,
      colorScheme,
      reducedMotion: "reduce",
    });
    await page.goto(new URL(path, root).href);
    await page.addStyleTag({ content: ':root { --open-font: "JetBrains Mono", monospace; }' });
    const file = new URL(`assets/${name}-${colorScheme}.png`, root);
    await page.screenshot({ path: file.pathname });
    await page.close();
  }
}
await browser.close();
