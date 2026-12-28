## What

Button that switches the page between the light and the dark theme. The module also exports `setTheme`.

## Capabilities

- Sizes md (the control height) and xl (52 px); shapes square and pill; variants ghost, surface and outline.
- Custom name, tooltip, attribute and storage key.
- `setTheme(theme, options?)` for code that is not a button.

## Use it when / do not use it when

- Use it once in an app's header or settings, with the same options the app's `appearanceBootScript` got.
- Include a boot script in the document head; without one, the stored theme is not applied before the first paint.
- Use `setAppearance` directly for brand, density or reduced transparency. This control changes the theme only.

## Limitations

- Two states only; there is no "follow the system" choice, and a click always stores light or dark.
- It observes the attribute of its own document. It does not listen for storage changes from another tab, or for a change of the system preference after load.
- The server draws the default theme, so the first client render can change the icon and `aria-pressed` for a user with another theme.
- The sun and moon of `icon="action"` are inline SVG paths; `icon="state"` uses the lucide icons, so the glyphs differ.
- It passes no other button attributes through (no `disabled`, no extra click handler).

## Changelog

- 1.1.0 (2026-12-05)
