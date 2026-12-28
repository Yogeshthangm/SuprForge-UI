## What

A titled block for when there is nothing to show (no records, no search results, first run), with an optional icon, description and next step.

## Capabilities

- `icon`, `description`, `action`, `headingLevel` (2 to 4), `variant` and `className`.
- In the panel variant, links directly inside the description are underlined and change colour on hover.

## Use it when / do not use it when

- Use `default` for a free-standing empty area.
- Use `panel` inside something that already draws a box: after a table header, in a card, or as a whole empty page.
- Do not use it for a failure. Use `ui-composition:error-state` or `ui-composition:load-problem`.
- Do not use it while data is loading. Use `ui-component:skeleton`.

## Limitations

- It is not announced when it appears.
- `title` is a string, because it is also the accessible name.
- Every instance is a named region, so several on one page add several landmarks.
- In the default variant the description is a `p`, so it must be phrasing content. In the panel variant it is a `div`.
- The panel variant has its own spacing and no border; only `className` changes it.
- Imported by the SuprWorks HRMS app only (commit 6162aeb). Other units reach it through `ui-composition:load-problem`.

## Changelog

- 1.0.0 (2026-12-02)
