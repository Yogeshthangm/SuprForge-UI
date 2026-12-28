## What

Pulsing block in the shape of the content it stands in for, until that content arrives; hidden from assistive technology.

## Capabilities

- Two tones; pulsing or static.
- Any size and shape through classes.

## Use it when / do not use it when

- Use it when the layout of the coming content is known, with one block per piece of content.
- Use `pulse={false}` for blocks inside a container that pulses as a whole.
- Use `ui-component:spinner` for a short wait in place, `ui-component:progress` for a known amount, and `EmptyState` or `ErrorState` when there is nothing to wait for.

## Limitations

- It has no size of its own: without a height class nothing is visible.
- It announces nothing. The caller must tell assistive technology that content is loading, for example with `aria-busy` or a status.
- There are no ready shapes (text lines, circle, card).
- Attributes are spread last, so a caller can override `aria-hidden`.
- A `rounded-*` class from the caller does not reliably replace the default radius, because classes are joined without tailwind-merge.
- `SkeletonProps` is not exported from the package barrel.

## Changelog

- 1.1.0 (2026-12-05)
