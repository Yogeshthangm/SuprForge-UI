## What

A status banner that says the admin is viewing the app as another person, with an exit button; a compact floating pill variant.

## Capabilities

- Bar and pill, custom exit label, any ReactNode for who.

## Use it when / do not use it when

- Use it whenever the session acts as another user.
- Do not use it for general notices (use Alert).

## Limitations

- It does not end the session; `onExit` does that.
- The pill can overlap content at the bottom; below md it is lifted 4.5rem plus the safe-area inset, which assumes a BottomTabs bar there.

## Changelog

- 1.0.0 (2026-12-05)
