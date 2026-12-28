## What

Tick box on Base UI Checkbox: checked, unchecked or indeterminate, with an optional label beside it.

## Capabilities

- `description`: a line of help, or the reason a box is disabled, under the label (from 1.2.0).
- `indeterminate`, `disabled`, `required` (aria-required, native required, and an aria-hidden mark after the label), `name` and `id`.
- Used by `ui-composition:form-field` (`CheckboxField`) and by the selection of `ui-module:data-table`.

## Use it when / do not use it when

- Use it for one yes or no answer in a form, or to select rows.
- Use `ui-component:switch` for a setting that takes effect at once, and `ui-component:radio-group` for one choice out of several.
- In a form with validation, use `CheckboxField`.

## Limitations

- It has no error of its own and takes no `aria-describedby`; the `description` and the required mark show only with a `label`.
- The visible box is 16 px; without a label the source adds no larger hit area.
- `label` is a string (`description` may be any node), and the props include no `value` and no ref.
- `checkbox.test.tsx` covers click, Space, label click, controlled state, the mixed state, disabled, required and the description, and runs axe with a label, with an aria-label and with a description.

## Changelog

- 1.3.0 (2026-12-28)
