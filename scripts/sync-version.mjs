// Copies the version from package.json into every file that names it.
// `npm version` runs this script. tests/docs.spec.js checks the result.
import { readFileSync, writeFileSync } from "node:fs";

const root = new URL("../", import.meta.url);
const { version } = JSON.parse(readFileSync(new URL("package.json", root), "utf8"));

for (const file of ["open.css", "README.md", "index.html", "docs/index.html", "demo/index.html"]) {
  const url = new URL(file, root);
  const text = readFileSync(url, "utf8");
  writeFileSync(url, text.replace(/(open\.css(?:@|#v| v)|<small>v)\d+\.\d+\.\d+/g, `$1${version}`));
}
