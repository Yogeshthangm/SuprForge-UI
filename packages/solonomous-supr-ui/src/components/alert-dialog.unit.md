## What

Confirmation dialog on Base UI AlertDialog: a title, an optional description, and two actions, Cancel and the named confirm action. It has `role="alertdialog"` and does not close on an outside click.

## Capabilities

- `tone`: `danger` (default) or `accent` for the confirm button.
- `confirmLabel` is required; `cancelLabel` defaults to "Cancel".
- Title and description are React nodes.

## Use it when / do not use it when

- Use it directly when a screen owns the open state of one confirmation.
- Use `ui-composition:confirm-provider` (`useConfirm`) when code needs to await the answer.
- Use `ui-component:dialog` for a form or any other content: this component has no body slot.

## Limitations

- `suprworks`, `webally` and `aio2` in the source are SuprForge theme and design-source names, not client names (CR-11).
- The confirm action always closes the dialog. There is no pending state, and `onConfirm` cannot keep it open.
- No `material`, `className` or `initialFocus` prop.
- `alert-dialog.test.tsx` covers the role, name, description, first focus, confirm, cancel, Escape, no outside dismissal and axe; other tests cover the Tab cycle.

## Changelog

- 1.1.1 (2026-12-11)
