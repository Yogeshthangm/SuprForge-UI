## What

A titled section on a card with an eyebrow, a two-weight heading and a top-right action slot.

## Capabilities

- `title`, `titleSoft`, `eyebrow`, `action`, `headingLevel` (2 or 3), `className`, `children`; all accept nodes.

## Use it when / do not use it when

- Use it for a section of a page that has a heading and maybe one action.
- Use `Card` with `CardTitle` when the card is a clickable tile, and `PageHeader` for the page title.

## Limitations

- One action slot; no footer slot.
- The region is named by the title text, so the title must be meaningful on its own.
- Padding comes from the card tokens; there is no padding option.

## Changelog

- 1.0.0 (2026-12-05)
