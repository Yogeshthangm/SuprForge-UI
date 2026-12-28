## What

Profile picture of a person on Base UI Avatar: the photo, or initials computed from the name while there is no photo.

## Capabilities

- Sizes sm (24 px), md (32 px), lg (40 px) and xl (42 px).
- Tones `accent` (default) and `neutral`.
- `grayscale` portrait treatment: the `--sf-avatar` fill (fallback `--sf-surface-3`) replaces the tone's fill.

## Use it when / do not use it when

- Use it for a person in a list, a header or a user menu.
- Inside a control, keep the avatar named and give the control no `aria-label` (the source explains WCAG 2.5.3).
- Set `decorative` when the person's name stands next to it.

## Limitations

- `suprworks`, `webally` and `aio2` in the source are SuprForge theme and design-source names, not client names (CR-11).
- The initials take the first code point of a word, so a letter outside the basic plane stays whole; a combining sequence is not kept together.
- A one-word name gives one letter.
- There is no presence dot, group or stack.
- The tests check classes and semantics in jsdom, with axe checks for the neutral decorative form and for the xl grayscale form. No test loads an image.

## Changelog

- 1.2.0 (2026-12-05)
