## What

Keycap that shows a key or a keyboard shortcut as text, in a small bordered `kbd` element.

## Capabilities

- Any content, for example one key per element.

## Use it when / do not use it when

- Use it to show a shortcut next to the action it runs, or in help text.
- Do not use it inside menus or the command palette: their `shortcut` field draws its own `kbd`.

## Limitations

- It shows a shortcut and binds no key.
- Height (20 px), text size (11 px) and radius (4 px) are fixed, not theme tokens.
- It does not translate key names per platform.
- `kbd.test.tsx` covers the element, attributes, class and one key per element, and runs axe on a shortcut sentence.

## Changelog

- 1.0.0 (2026-12-02)
