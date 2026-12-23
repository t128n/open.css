export default {
  extends: "stylelint-config-standard",
  rules: {
    // --open-* is public API, --_* is private to the stylesheet.
    "custom-property-pattern": "^(open-|_)[a-z][a-z-]*$",
    // Sections are ordered for reading; the browser tests cover the cascade.
    "no-descending-specificity": null,
    // `body` appears once as the type root and once as the screen.
    "no-duplicate-selectors": null,
    // Safari still needs -webkit-text-size-adjust.
    "property-no-vendor-prefix": null,
    // Notation and spacing are a matter of taste; Prettier owns the formatting.
    "alpha-value-notation": null,
    "color-hex-length": null,
    "declaration-empty-line-before": null,
    "media-feature-range-notation": null,
    "rule-empty-line-before": null,
    "value-keyword-case": null,
  },
};
