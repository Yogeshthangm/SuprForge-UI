## What

Segmented control on Base UI Toggle Group: a row of pressable items, of which one is always pressed, or any number with `multiple`.

## Capabilities

- Single or multiple selection; controlled or uncontrolled, with the types split by mode.
- Icons, icon-only items with `aria-label`, sizes sm and md.
- `role` group or toolbar; whole-group `disabled`.

## Use it when / do not use it when

- Use it to switch a mode or a filter in place, or with `multiple` for a small set such as days of the week.
- Use `ui-component:tabs` when each choice has a panel, `ui-component:radio-group` for a form choice with descriptions, and `ui-component:switch` for a single on or off.

## Limitations

- No per-item `disabled`, no vertical orientation and no form `name`.
- A controlled single `value` that matches no item leaves nothing pressed.
- The row does not wrap or scroll when its items are wider than the container.
- The icon is always `aria-hidden`; an icon-only item needs its `aria-label`.
- With an empty `items` array an uncontrolled single group has no value.
- `KNOWN-ISSUES.md` (SW-5) has an open item on the item padding: the HRMS "Sat" toggle is 6 px narrower than before.

## Changelog

- 1.4.0 (2026-12-28)
