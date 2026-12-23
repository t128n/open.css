# Contributing

`open.css` is the product. Edit it directly, because there is no build step. The website is plain HTML
in `index.html`, `docs/`, `demo/` and `examples/`, and it uses the same stylesheet.

## Set up

You need Node.js 22 or later.

```bash
npm ci
npx playwright install
npm start
```

`npm start` serves the site at <http://localhost:4173>.

## Check a change

| Command               | What it does                                                |
| --------------------- | ----------------------------------------------------------- |
| `npm run check`       | Runs the linters and all tests in Chromium, Firefox, WebKit |
| `npm run lint`        | Runs Prettier, Stylelint and html-validate                  |
| `npm test`            | Runs the browser tests                                      |
| `npm run format`      | Formats all files                                           |
| `npm run screenshots` | Renders the preview images in `assets/`                     |

To test in one browser, run `npm test -- --project chromium`.

## Rules for the stylesheet

- Put every rule inside `@layer open`.
- Use element, attribute and state selectors. Don't add classes.
- Wrap selectors in `:where()` unless a rule must beat another one in the layer.
- Build sizes from `--open-cell-w` and `--open-cell-h`. Take border widths out of the padding.
- Name public tokens `--open-*` and private ones `--_*`.
- Give decorative `content` an empty alternative: `content: "[ " / ""`.

When you add or change a token or an attribute, update `docs/index.html`. A test compares the docs
with the stylesheet.

## Release

1. Add a section for the new version to `CHANGELOG.md`.
2. Run `npm version <major|minor|patch> --no-git-tag-version`. This updates every file that names the
   version.
3. Merge the change to `main`.
4. Run the **Release** workflow in the Actions tab. It tests `main`, then creates the tag and the
   GitHub release that jsDelivr serves.
