## What

Status notice inside a page: a bordered box in one of five tones, with an optional title, icon and text.

## Capabilities

- Tones: neutral, danger, warning, success, info.
- `title`, `icon` and `children` are React nodes; other `div` attributes pass through.

## Use it when / do not use it when

- Use it for a message that belongs to the page or form it stands in. `Form attention` uses it for the summary of a failed submit.
- Use `ui-component:toaster` for a short message that leaves by itself.
- Use `ui-composition:error-state` or `ui-composition:load-problem` when the content itself could not be shown.

## Limitations

- `suprworks`, `webally` and `aio2` in the source are SuprForge theme and design-source names, not client names (CR-11).
- It cannot be dismissed and has no action slot of its own.
- The title is a paragraph, not a heading.
- The tests cover tones, role and classes, with an axe check per tone in jsdom. They do not check how a screen reader announces a notice that is added later.

## Changelog

- 1.2.0 (2026-12-28)
