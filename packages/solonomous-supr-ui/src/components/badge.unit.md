## What

Small label that marks a status or a category in a semantic tone, filled soft, solid, outline or with the CTA fill.

## Capabilities

- Tones neutral, muted, accent, success, warning, danger and info.
- Variants soft, solid, outline and cta; sizes md, lg and caps.
- Any content, such as an icon and a text.

## Use it when / do not use it when

- Use it for a short status, category or count beside the thing it describes.
- Use `StatusBadge` when the tone should follow a status word, and `Alert` for a message.
- Do not use it as a button, a link or a removable chip. It is not interactive.

## Limitations

- `suprworks`, `webally` and `aio2` in the source are SuprForge theme and design-source names, not client names (CR-11).
- `KNOWN-ISSUES.md` (SW-3, open): in most tones the outline variant's border is invisible, because `border-transparent` wins over the tone's border colour. Only the warning outline shows it.
- The tone is not announced; the text must carry the meaning.
- The text does not wrap and is not truncated.
- The `caps` size is 9 px text.
- `data-tone` is still set with `variant="cta"`, where the tone has no effect.

## Changelog

- 1.3.0 (2026-12-28)
