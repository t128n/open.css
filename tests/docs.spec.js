import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const css = read("open.css");
const { version } = JSON.parse(read("package.json"));
const compact = (value) => value.replace(/\s+/g, " ").trim();

test.beforeEach(({ browserName }) => {
  test.skip(browserName !== "chromium", "These checks compare files, so one browser is enough");
});

test("the docs list every token with its default", async ({ page }) => {
  const root = css.slice(css.indexOf(":root {"), css.indexOf("/* Private"));
  const defined = Object.fromEntries(
    [...root.matchAll(/(--open-[\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [
      name,
      compact(value),
    ]),
  );
  await page.goto("/docs/");
  const documented = await page
    .getByRole("region", { name: /tokens$/ })
    .locator("tbody tr")
    .evaluateAll((rows) =>
      Object.fromEntries(rows.map((row) => [...row.cells].slice(0, 2).map((c) => c.textContent))),
    );
  // The font stack is summarised in the docs.
  documented["--open-font"] = defined["--open-font"];
  expect(Object.fromEntries(Object.entries(documented).map(([k, v]) => [k, compact(v)]))).toEqual(
    defined,
  );
});

test("the docs list every attribute value the stylesheet matches", async ({ page }) => {
  await page.goto("/docs/");
  const text = await page.locator("main").innerText();
  const rules = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const attributes = [...rules.matchAll(/\[((?:data|aria)-[\w-]+)(?:="([^"]*)")?\]/g)];
  const missing = attributes.flatMap(([, name, value]) =>
    [name, value].filter((term) => term && term !== "false" && !text.includes(term)),
  );
  expect(attributes.length).toBeGreaterThan(20);
  expect([...new Set(missing)]).toEqual([]);
});

test("every file names the current version", () => {
  expect(css).toContain(`open.css v${version} `);
  expect(read("CHANGELOG.md")).toContain(`## ${version}`);
  const files = ["README.md", "index.html", "docs/index.html", "demo/index.html"];
  for (const file of files) {
    const found = [...read(file).matchAll(/(?:open\.css(?:@|#v)|<small>v)(\d+\.\d+\.\d+)/g)];
    expect(found.length, file).toBeGreaterThan(0);
    for (const [, used] of found) expect(used, file).toBe(version);
  }
});
