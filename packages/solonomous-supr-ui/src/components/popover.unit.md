## What

Non-modal panel anchored to its trigger, on Base UI Popover. Escape and a click outside close it.

## Capabilities

- `side`: top, bottom (default), left, right. `align`: start, center (default), end.
- Controlled or uncontrolled open state.
- Any content; `material` swaps the popup fill for a material recipe.

## Use it when / do not use it when

- Use it for a small panel of details or controls that belongs to one trigger and does not block the page.
- Use `ui-component:tooltip` for a short hint, `DropdownMenu` for a list of actions, and `Dialog` or `ui-component:sheet` for a task that must be finished or cancelled.

## Limitations

- Base UI gives the popup `role="dialog"`, but this component renders no Base UI title and takes no label, so the panel has no accessible name.
- It is not modal: there is no backdrop. There is no `modal`, `initialFocus` or `defaultOpen` prop.
- The default width and padding are classes joined without tailwind-merge, so a `w-*` or `p-*` in `className` does not reliably replace them.
- No arrow, no close button and no scroll limit for tall content.
- No axe check of the open panel is in the package's component tests.

## Changelog

- 1.1.1 (2026-12-11)
