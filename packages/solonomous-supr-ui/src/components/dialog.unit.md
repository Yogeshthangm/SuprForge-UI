## What

Modal dialog on Base UI Dialog: a title, an optional description, a body, a footer and a Close button over a backdrop. `DialogClose` turns any element into a close control.

## Capabilities

- `footer` for actions, aligned to the end.
- `material` for the surface and `className` for the popup.
- `size="xl"`: a large window whose body scrolls between a fixed header and footer, for a whole work area such as the settings window (from 1.1.0).
- `size="full"`: a work area with columns of its own, each `h-full` and scrolling by itself, for a record with its log beside it (from 1.2.0).
- `actions`: controls of the window itself beside Close, such as a button that shows or hides a panel (from 1.2.0).
- A press outside closes only the topmost open layer: an open kit list or Popover inside it closes first, never the dialog with it (from 1.1.0).

## Use it when / do not use it when

- Use it for a form or content that must be finished or closed before going on.
- Use `ui-component:alert-dialog` or `ui-composition:confirm-dialog` to confirm an action, and `ui-component:sheet` for a side panel.
- Use `ui-component:popover` for content that should not block the page.

## Limitations

- Three sizes only, `md`, `xl` and `full`. The width is fixed in the frame class, and a width in `className` is appended without merging, so it competes with the size's own width (which wins depends on Tailwind's CSS order).
- It is always modal, and no prop turns off closing by Escape or an outside click; a controlled caller can only ignore the change.
- The Close button is always shown; its name "Close" is fixed.
- In `md` the whole popup scrolls, so header and footer scroll with the body; only `xl` and `full` scroll the body alone.
- The component tests cover focus, Tab, Escape, `aria-modal` and the token classes in jsdom; `dialog.test.tsx` adds the trigger, close control, controlled use and an axe run on the open dialog; `dialog-size.test.tsx` covers the sizes, the header actions and an axe run on the `xl` and the `full` frame; `dialog-outside-press.test.tsx` covers the outside press with the plain list, the search box and no list open; `dialog-popup-outside-press.test.tsx` the Popover, an expanded disclosure, a click with no press before it and the window listener while closed. jsdom has no layout: the tests press the backdrop element itself.
- The topmost-layer rule finds an open layer by its trigger's ARIA state inside the dialog: a popup whose trigger sets no `aria-expanded` (the kit `ContextMenu`'s area) is not seen. The kit `DropdownMenu` and `ContextMenu` are modal, so a press outside them lands on their own backdrop and never reaches the dialog.

## Changelog

- 1.2.0 (2026-12-28)
