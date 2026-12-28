## What

The library's one button, as text (`Button`) or icon only (`IconButton`). Overlays, tables and AI components render it, directly or as a Base UI `render`.

## Capabilities

- Variants: primary, secondary, ghost, outline, danger, cta, soft, destructive-soft, inverse, surface, chip, segment, nav, rail, link.
- Sizes xs, sm, md, lg, xl and rail. Without a size, chip, segment, nav and link use their own geometry.
- Shapes `pill` and `rounded`; for `IconButton` `square`, `pill` and `nav`.
- `layout` `row` and `bare` for list rows, `tone="muted"` for the link variant, `padding="wide"` for md.
- `IconButton` requires `label`, which becomes its `aria-label`.

## Use it when / do not use it when

- Use it for every action. Use `render` with a link for navigation that looks like a button.
- Use `IconButton` when there is no visible text.
- For a form's submit use `type="submit"`, or `form.SubmitButton` from `ui-composition:form`.

## Limitations

- `suprworks`, `webally` and `aio2` in the source are SuprForge theme and design-source names, not client names (CR-11).
- While `loading`, the spinner's name "Working" is part of the button's accessible name.
- `IconButton` has no `loading` state and shows no tooltip of its own.
- `tone` is read only by `link`, and `padding` only by the md size.
- `TokenIconButton`, `PAGER_GEOMETRY` and `IconButtonGeometry` are importable from the subpath but are not part of the contract.
- `cn` does not merge classes: a caller's class for a property the variant already sets may not win.
- The ref type is `HTMLButtonElement` even when another element is rendered.
- `button.test.tsx` covers click, keyboard, disabled, loading, rendered links and an axe check over every variant except `rail` (icon-only; it is checked through `SidebarRailItem`); other tests pin classes in jsdom.

## Changelog

- 1.3.0 (2026-12-28)
