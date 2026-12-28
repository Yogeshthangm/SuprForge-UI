## What

Card surface with its parts (header, title, description, content, footer), and `cardClass`, the same class string for plain elements that are styled as cards.

## Capabilities

- Materials solid, frosted, glass and floating.
- Padding none, sm (p-4), md (p-5) and lg (p-6) on a variant.
- `interactive` adds hover elevation and a pointer cursor.

## Use it when / do not use it when

- Use it to group content on a surface.
- Use `cardClass` when the element must be something else, for example a link.
- Use `ui-component:kpi-card` for one number with its change.

## Limitations

- `suprworks`, `webally` and `aio2` in the source are SuprForge theme and design-source names, not client names (CR-11).
- `interactive` changes the look only: it adds no role, tab stop or key handling.
- `padding` is ignored without a variant, and `material` has no effect on a variant's look, although `data-material` is still set.
- `CardFooter` reads no padding tokens, unlike the header and the content.
- `card.test.tsx` covers the slots, heading level, `cardClass`, variants and an axe check; classes are pinned in jsdom, not real paint.

## Changelog

- 1.2.0 (2026-12-05)
