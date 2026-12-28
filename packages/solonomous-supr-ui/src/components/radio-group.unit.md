## What

Choice of exactly one option from a short visible list, on Base UI Radio Group: a group label, and for each option a radio with its label and an optional description.

## Capabilities

- Controlled or uncontrolled; a form `name`.
- Vertical (default) or horizontal, which wraps.
- Per-option description and per-option `disabled`.

## Use it when / do not use it when

- Use it when the user picks one of a few options and should see them all, possibly with a description of each.
- Use `ui-component:select` for a longer list, `ui-component:toggle-group` for a compact view switch, and `ui-component:switch` for on or off.

## Limitations

- Without `label` the group has no accessible name: there is no `aria-label` prop.
- No group-level `disabled`, `required`, `readOnly`, hint or error. It is not one of the bound form fields.
- The description sits inside the option's `<label>`, so it is part of the radio's accessible name rather than a separate description.
- Labels and descriptions are strings.
- The radio itself is 16 px at the default density; the label text enlarges the clickable area.
- No test covers `disabled`, `name`, controlled use or the horizontal layout.

## Changelog

- 1.2.1 (2026-12-03)
