## What

Tabs on Base UI Tabs: a list of triggers with optional badges, and the panel of the selected one, in a line or a pill look.

## Capabilities

- Controlled or uncontrolled.
- Variants `line` (default) and `pill`; pill sizes `md` and `sm`.
- `fullWidth` triggers that share the width; text, count or dot badges.
- `aria-label` for the list, `className` and `listClassName`.

## Use it when / do not use it when

- Use it to switch between views of the same thing on one page.
- Use `ui-component:toggle-group` to pick a mode that has no panel, and `ui-component:nav-item` for moving between pages.

## Limitations

- No disabled tab, no vertical orientation and no option to keep panels mounted, so a panel's local state is lost when the user leaves it.
- The pill list does not scroll or wrap when its tabs are wider than the container.
- The list has no accessible name unless `aria-label` is given.
- `size` affects only the pill variant.
- `onValueChange` is called with a string made from Base UI's value. When every tab of an uncontrolled list is removed, Base UI reports `null`; the callback is not called then.
- `KNOWN-ISSUES.md` (SW-5) has an open item on the trigger padding of `size="sm"`: the HRMS departments tab is 8 px off its earlier width.

## Changelog

- 1.5.0 (2026-12-28)
