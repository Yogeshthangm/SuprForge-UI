## What

Small turning ring that says something is loading, exposed as a status with a name.

## Capabilities

- Sizes sm, md (default) and lg.
- A custom `label`, and a `className`.
- Takes the colour of the text around it.

## Use it when / do not use it when

- Use it for a short wait in place, such as inside a button or a small panel.
- Use `ui-component:skeleton` when the layout of the coming content is known, and `ui-component:progress` when the amount done is known.
- Inside a `Button`, use `loading` instead of adding a Spinner.

## Limitations

- The name is an `aria-label` only; there is no visible text.
- It is always a status. A caller that already gives a text must hide it, as `SubmitButton` does with an `aria-hidden` wrapper.
- Under reduced motion it is a static ring, so motion does not tell the user that work goes on.
- It passes no other HTML attributes through, and there is no delay before it shows.
- No test covers reduced motion.

## Changelog

- 1.0.0 (2026-12-02)
