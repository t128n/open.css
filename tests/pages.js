export const pages = [
  "/",
  "/docs/",
  "/demo/",
  "/examples/dashboard.html",
  "/examples/article.html",
  "/examples/settings.html",
];

/** Renders an HTML fragment as the body of a page that links open.css. */
export async function render(page, body, { css = "" } = {}) {
  await page.goto("/LICENSE");
  await page.setContent(
    `<!doctype html><html lang="en"><title>test</title>
     <style>${css}</style><link rel="stylesheet" href="/open.css"><body>${body}`,
  );
}

export const style = (locator, property) =>
  locator.evaluate((element, name) => getComputedStyle(element).getPropertyValue(name), property);
