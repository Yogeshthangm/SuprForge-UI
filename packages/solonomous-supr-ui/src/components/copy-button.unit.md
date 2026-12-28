## What

`CopyButton`: an icon button that puts one value on the clipboard and says "Copied" beside itself for two seconds.

## Capabilities

- `value`, `label` and `className`. Pressing again starts the two seconds again.

## Use it when / do not use it when

- Use it beside a value the person can also see and select. Name what is copied in `label` ("Copy the public key").
- For a single-use password link use `ui-composition:secret-link-panel`.

## Limitations

- The outcome texts are fixed English.
- It does not select the value when copying is refused; keep the value selectable.

## Changelog

- 1.0.0 (2026-12-24)
