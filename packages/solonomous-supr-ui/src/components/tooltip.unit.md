## What

Short label that appears beside an element on hover or keyboard focus, on Base UI Tooltip. The module also exports `TooltipProvider`, which shares the open delay.

## Capabilities

- Four sides and an adjustable gap.
- Any node as `content`.
- Keeps the trigger's accessible name and its own description.

## Use it when / do not use it when

- Use it for supplementary text, such as the name of an icon button that already has an accessible name.
- Do not put needed information or controls in it. Use `ui-component:popover` for content the user must reach.
- Do not use it as the only name of a control.

## Limitations

- Uncontrolled only: no `open`, `onOpenChange`, per-tooltip delay or `disabled`.
- No `align` and no `className`.
- Base UI opens it on mouse hover and focus, not on touch.
- The child's existing `aria-describedby` must be a prop on that child; one added inside it is not seen.
- A child that does not forward its ref and props gets no tooltip.

## Changelog

- 1.0.0 (2026-12-02)
