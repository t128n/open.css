import { expect, test } from "@playwright/test";
import { render, style } from "./pages.js";

const LINE = 24;
const height = (locator) => locator.evaluate((element) => element.getBoundingClientRect().height);

test.describe("cell grid", () => {
  for (const [name, html] of Object.entries({
    paragraph: "<p id=x>text</p>",
    heading: "<h2 id=x>text</h2>",
    button: "<button id=x>text</button>",
    input: '<input id=x aria-label="x">',
    select: '<select id=x aria-label="x"><option>a</option></select>',
    checkbox: '<input id=x type=checkbox aria-label="x">',
    summary: "<details><summary id=x>text</summary></details>",
    rule: "<hr id=x>",
  })) {
    test(`a ${name} is one line tall`, async ({ page }) => {
      await render(page, html);
      expect(await height(page.locator("#x"))).toBeCloseTo(LINE, 1);
    });
  }

  for (const border of ["", "double", "heavy", "rounded", "dashed", "none"]) {
    test(`a pane with border "${border}" adds one line`, async ({ page }) => {
      await render(page, `<section id=x data-border="${border}"><p>text</p></section>`);
      expect(await height(page.locator("#x"))).toBeCloseTo(LINE * 2, 1);
    });
  }

  test("each table row adds one line", async ({ page }) => {
    const table = (rows) => `<table>${"<tr><td>a</td><td>b</td></tr>".repeat(rows)}</table>`;
    await render(page, table(2) + table(7));
    const [short, long] = await page
      .locator("table")
      .evaluateAll((all) => all.map((element) => element.getBoundingClientRect().height));
    expect(long - short).toBeCloseTo(LINE * 5, 1);
  });
});

test("one blank line follows a paragraph, a list, a pane and a grid", async ({ page }) => {
  await render(
    page,
    "<p>a</p><ul><li>a</li></ul><section>a</section><div data-grid=2><p>a</p></div><p>end</p>",
  );
  const gaps = await page.locator("body > *").evaluateAll((all) => {
    const boxes = all.map((element) => element.getBoundingClientRect());
    return boxes.slice(1).map((box, i) => Math.round(box.top - boxes[i].bottom));
  });
  expect(gaps).toEqual([LINE, LINE, LINE, LINE]);
});

test.describe("colour scheme", () => {
  const DARK = "rgb(12, 12, 12)";
  const LIGHT = "rgb(251, 251, 251)";

  test("follows the system", async ({ page }) => {
    await render(page, "<p>text</p>");
    await page.emulateMedia({ colorScheme: "dark" });
    expect(await style(page.locator("body"), "background-color")).toBe(DARK);
    await page.emulateMedia({ colorScheme: "light" });
    expect(await style(page.locator("body"), "background-color")).toBe(LIGHT);
  });

  test("data-theme on the root beats the system", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await render(page, "<p>text</p>");
    await page.locator("html").evaluate((root) => (root.dataset.theme = "dark"));
    expect(await style(page.locator("body"), "background-color")).toBe(DARK);
  });

  test("data-theme on an element switches its text and background", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await render(page, '<section id=x data-theme="light"><p>text</p></section>');
    expect(await style(page.locator("#x"), "background-color")).toBe(LIGHT);
    expect(await style(page.locator("#x p"), "color")).toBe("rgb(26, 26, 26)");
  });

  for (const scheme of ["dark", "light"]) {
    test(`text tokens reach 4.5:1 on every background in ${scheme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await render(page, "<i id=x></i>");
      const failures = await page.locator("#x").evaluate((probe) => {
        const luminance = (token) => {
          probe.style.color = `var(--open-${token})`;
          const [r, g, b] = getComputedStyle(probe)
            .color.match(/[\d.]+/g)
            .map((channel) => channel / 255)
            .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
          return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };
        const inks = "text text-strong text-muted accent primary success warning error info";
        return inks.split(" ").flatMap((ink) =>
          ["bg", "bg-panel", "bg-element"].flatMap((paper) => {
            const [low, high] = [luminance(ink), luminance(paper)].sort((a, b) => a - b);
            const ratio = (high + 0.05) / (low + 0.05);
            return ratio < 4.5 ? [`${ink} on ${paper}: ${ratio.toFixed(2)}`] : [];
          }),
        );
      });
      expect(failures).toEqual([]);
    });
  }
});

test.describe("overrides", () => {
  test("unlayered element rules win, even when loaded first", async ({ page }) => {
    await render(page, '<nav><a href="#" aria-current="page">x</a></nav>', {
      css: "a { background: rgb(1, 2, 3); }",
    });
    expect(await style(page.locator("a"), "background-color")).toBe("rgb(1, 2, 3)");
  });

  test("tokens can be replaced from unlayered CSS", async ({ page }) => {
    await render(page, "<a href='#'>x</a>", { css: ":root { --open-accent: rgb(1, 2, 3); }" });
    expect(await style(page.locator("a"), "color")).toBe("rgb(1, 2, 3)");
  });
});

test.describe("grids", () => {
  const columns = async (page) =>
    (await style(page.locator("#x"), "grid-template-columns")).split(" ").length;

  test("use the requested columns and collapse on narrow screens", async ({ page }) => {
    await render(page, '<div id=x data-grid="3"><p>a</p><p data-span="2">b</p></div>');
    expect(await columns(page)).toBe(3);
    await page.setViewportSize({ width: 600, height: 800 });
    expect(await columns(page)).toBe(1);
  });
});

test.describe("states", () => {
  test("decorative glyphs stay out of accessible names", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "Playwright computes names itself; one engine is enough");
    await render(page, "<h1>Title</h1><button aria-busy=true>Save</button>");
    await expect(page.getByRole("heading")).toHaveAccessibleName("Title");
    await expect(page.getByRole("button")).toHaveAccessibleName("Save");
  });

  test("keyboard focus inverts a button", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await render(page, "<button>x</button>");
    await page.keyboard.press("Tab");
    expect(await style(page.locator("button"), "background-color")).toBe("rgb(250, 250, 250)");
  });

  test("keyboard focus outlines a scroll container without inverting it", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await render(page, "<pre tabindex=0>x</pre>");
    await page.keyboard.press("Tab");
    expect(await style(page.locator("pre"), "background-color")).toBe("rgb(22, 22, 22)");
    expect(await style(page.locator("pre"), "outline-style")).toBe("solid");
  });

  for (const [name, html] of Object.entries({
    button: "<button>x</button>",
    checkbox: '<input type="checkbox" aria-label="x">',
    range: '<input type="range" aria-label="x">',
    text: '<input aria-label="x">',
  })) {
    test(`focus on a ${name} stays visible in forced colours`, async ({ page }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await render(page, html);
      await page.keyboard.press("Tab");
      expect(await style(page.locator(":focus"), "outline-style")).toBe("solid");
    });
  }

  test("a selected row recolours status text", async ({ page }) => {
    await render(
      page,
      '<table><tr aria-selected="true"><td>a</td><td data-status="ok">b</td></tr></table>',
    );
    const [plain, status] = await page
      .locator("td")
      .evaluateAll((cells) => cells.map((cell) => getComputedStyle(cell).color));
    expect(status).toBe(plain);
  });

  test("animations stop under reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await render(page, "<p aria-busy=true>a</p><p data-cursor>b</p>");
    const names = await page.evaluate(() => [
      getComputedStyle(document.querySelector("[aria-busy]"), "::before").animationName,
      getComputedStyle(document.querySelector("[data-cursor]"), "::after").animationName,
    ]);
    expect(names).toEqual(["none", "none"]);
  });

  test("meters are drawn in the colour of their range", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await render(
      page,
      [20, 70, 95]
        .map((v) => `<meter aria-label=x max=100 low=60 high=85 optimum=10 value=${v}></meter>`)
        .join(""),
    );
    // Pseudo-element styles are not readable here, so sample the painted pixels.
    const hues = [];
    for (const meter of await page.locator("meter").all()) {
      const png = (await meter.screenshot()).toString("base64");
      hues.push(
        await page.evaluate(async (data) => {
          const image = new Image();
          image.src = `data:image/png;base64,${data}`;
          await image.decode();
          const canvas = new OffscreenCanvas(image.width, image.height).getContext("2d");
          canvas.drawImage(image, 0, 0);
          const [r, g, b] = canvas.getImageData(3, image.height / 2, 1, 1).data;
          if (b > r && b > g) return "blue";
          return g > r ? "green" : g > r * 0.6 ? "amber" : "red";
        }, png),
      );
    }
    expect(hues).toEqual(["green", "amber", "red"]);
  });
});
