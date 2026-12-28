## What

Modal side panel: a Base UI Dialog docked to the left, right or bottom edge, with a title, an optional description, a Close button and a body.

## Capabilities

- `side`: left, right (default), bottom. Any material.
- Controlled or uncontrolled; a chosen initial focus.
- Header with description, or no visible header.
- A press outside closes only the topmost open layer: an open kit list or Popover inside it closes first, never the sheet with it (from 1.0.1).

## Use it when / do not use it when

- Use it for filters, a detail panel, a short form or phone navigation that should keep the page behind it in place.
- Use `Dialog` for a centred task, `AlertDialog` to confirm a consequential action, and `ui-component:popover` for something small and non-modal.
- With `hideHeader`, give the body its own visible way to close.

## Limitations

- No top side, no footer slot and no non-modal mode.
- The whole panel scrolls, so with long content the header and its Close button scroll away.
- With `hideHeader` the `description` is not rendered, and nothing visible closes the panel.
- A width class in `className` does not reliably replace the default width, because classes are joined without tailwind-merge. Use `width`.
- No `onOpenChangeComplete`, unlike `Dialog`.
- No test covers the bottom side or a custom `initialFocus` on a Sheet.
- The topmost-layer rule finds an open layer by its trigger's ARIA state inside the sheet: a popup whose trigger sets no `aria-expanded` (the kit `ContextMenu`'s area) is not seen. The kit `DropdownMenu` and `ContextMenu` are modal, so a press outside them lands on their own backdrop and never reaches the sheet.

## Changelog

- 1.0.1 (2026-12-11)
