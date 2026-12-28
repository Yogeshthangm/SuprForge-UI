## What

An edge panel (left, right or bottom) with a title, an optional description and a close button, on Base UI Drawer. It dismisses by swipe toward its edge.

## Capabilities

- Navigation drawers on phones, filter panels, bottom sheets.
- A modal dialog that says so to assistive technology (`aria-modal`, from 1.0.1).
- A press outside closes only the topmost open layer: an open kit list or Popover inside it closes first, never the drawer with it (from 1.0.1).

## Use it when / do not use it when

- Use it for panels the user may swipe away. Do not use it for a centred confirmation (use `ui-component:dialog`).

## Limitations

- No snap points or nested drawers are exposed.
- Swipe needs a touch or pointer device; keyboard users close it with Escape or the Close button.
- The kit Select's pass-on inside a modal popup is tested with the kit Dialog, not with the Drawer; the Drawer's
  `aria-modal` is tested in `drawer-aria-modal.test.tsx`.
- The topmost-layer rule finds an open layer by its trigger's ARIA state inside the drawer: a popup whose trigger sets no `aria-expanded` (the kit `ContextMenu`'s area) is not seen. The kit `DropdownMenu` and `ContextMenu` are modal, so a press outside them lands on their own backdrop and never reaches the drawer.

## Changelog

- 1.0.1 (2026-12-11)
