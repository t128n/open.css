# open.css

Classless terminal UI for semantic HTML. Link one stylesheet, write plain HTML, and every element
lands on a character grid. No classes, no build step, no JavaScript.

[Website](https://t128n.github.io/open.css/) · [Docs](https://t128n.github.io/open.css/docs/) ·
[Demo](https://t128n.github.io/open.css/demo/)

<picture>
  <source media="(prefers-color-scheme: light)" srcset="assets/dashboard-light.png" />
  <img src="assets/dashboard-dark.png" alt="A server dashboard with a host list, load meters, deploy progress, a service table and a log" />
</picture>

## Install

Add this line to the `<head>` of your page:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/t128n/open.css@0.1.0/open.css" />
```

You can also download [`open.css`](open.css) and serve it yourself, or install it for a bundler:

```bash
npm install github:t128n/open.css#v0.1.0
```

## Use

Write semantic HTML. A heading at the start of a `<section>`, `<article>` or `<aside>` becomes the
title on its border.

```html
<main>
  <h1>Release</h1>
  <div data-grid="2">
    <section>
      <h2>Build</h2>
      <p aria-busy="true">Compiling 14 of 32</p>
      <p><progress max="32" value="14" aria-label="Build"></progress></p>
    </section>
    <section>
      <h2>Tests</h2>
      <p data-status="ok">128 passed</p>
      <button>Run again</button>
    </section>
  </div>
</main>
```

State comes from attributes that HTML already has, such as `aria-current`, `aria-selected` and
`disabled`. A few `data-*` attributes cover grids, border styles and status colours. The
[docs](https://t128n.github.io/open.css/docs/#attributes) list all of them.

## Customise

Change a token, or style the element. Every rule is in `@layer open`, so any CSS you write outside a
layer overrides it.

```css
:root {
  --open-screen-width: 100ch;
  --open-primary: light-dark(#7a3e9d, #c792ea);
}
```

Colours follow the system setting. Set `data-theme="dark"` or `data-theme="light"` on any element to
force a scheme.

## Examples

| [Settings form](examples/settings.html)                                               | [Article](examples/article.html)                                            |
| ------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| ![A settings form with a field error and a list of buttons](assets/settings-dark.png) | ![An article with headings, code and a quotation](assets/article-light.png) |

## Browser support

Chrome and Edge 123, Firefox 128, Safari 17.5, and later versions.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Changes in each version are in the [changelog](CHANGELOG.md).

The design comes from [OpenTUI](https://opentui.com) and [OpenCode](https://opencode.ai).

## License

[MIT](LICENSE)
