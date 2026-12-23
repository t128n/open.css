# Changelog

This project follows [Semantic Versioning](https://semver.org). The public API is the set of
`--open-*` tokens, the `data-*` attributes and the `open` layer name. Before 1.0, a minor release can
change them.

## 0.1.0

First release.

Changes since the first commit:

- Light-scheme success, warning, error and info colours are darker, so text reaches a contrast of 4.5:1.
- Placeholders use the muted text colour instead of the faint one.
- Links in paragraphs, descriptions and captions are underlined.
- `data-theme` on an element now switches its text colour and paints its background.
- Meters turn green, amber or red by their range. They were always blue.
- A blank line follows a `data-grid` container, as it does every other block.
- Focus on links, buttons and toggles is visible in forced-colours mode.
- Status text is readable in selected table rows and pressed buttons.
- Focus outlines scrollable `<pre>` and `<figure>` elements instead of inverting them.
- Screen readers skip decorative brackets, slashes, arrows and spinner frames.
