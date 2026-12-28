## What

On/off control on Base UI Switch: a thumb in a track that is checked or not, with an optional label beside it.

## Capabilities

- Controlled or uncontrolled; a form `name`; disabled.
- With a visible label or with an `aria-label` only.

## Use it when / do not use it when

- Use it for a setting that takes effect at once.
- Use `Checkbox` for a choice that is sent with a form, and `ui-component:toggle-group` or `ui-component:radio-group` for more than two states.

## Limitations

- With neither `label` nor `aria-label` the control has no accessible name. `aria-label` is ignored when `label` is given.
- No `required`, `readOnly`, `value`, description, hint or error, and it is not one of the bound form fields.
- No pending state for a setting that is saved on the server: the caller must control `checked` and revert it on failure.
- The label is a string and always follows the control.
- One size: the track is 20 by 36 px at the default density.
- No test covers `disabled` or controlled use.

## Changelog

- 1.1.0 (2026-12-28)
