## What

One-pixel divider line, horizontal or vertical, on Base UI Separator.

## Capabilities

- `orientation`: horizontal (default) or vertical.
- A `className` for margins.

## Use it when / do not use it when

- Use it between sections of a card or panel, or between groups in a row.
- Use `ToolbarSeparator` inside a toolbar, and a `{ separator: true }` entry inside a menu.
- Do not use it as a resizer: it takes no input.

## Limitations

- The source comment calls it decorative, but it carries `role="separator"` and is not hidden from assistive technology. There is no prop to make it decorative.
- One thickness and one colour; no label in the middle of the line.
- It passes no other HTML attributes through.
- A vertical line needs a parent with a height.

## Changelog

- 1.0.0 (2026-12-02)
