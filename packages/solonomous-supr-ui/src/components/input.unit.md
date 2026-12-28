## What

Text field on Base UI Field: `Input` (one line) and `Textarea` with an optional label, hint and error, and the `RequiredMark` asterisk.

## Capabilities

- All native `input` and `textarea` attributes except the input's `size`.
- `fieldClassName` for the wrapper; `className` for the control.

## Use it when / do not use it when

- Use it for free text, and for search boxes with `variant="bare"`.
- In a form use the bound fields of `ui-composition:form`; for phone, amount, code or date boxes use `ui-composition:rule-input`, which filters and caps what is typed.
- Use `ui-composition:password-field` for passwords.

## Limitations

- It applies no typing filter, cap or normalisation.
- `label`, `hint` and `error` are strings, and an error hides the hint.
- `controlSize` and the `prefilled` fill do not apply to the bare variant.
- `InputProps` and `TextareaProps` declare no `ref`.
- There are no prefix, suffix, clear or counter slots.
- The bare variant draws no focus ring: the surrounding surface must.
- The tests check classes, wiring and required marks in jsdom; `input.test.tsx` adds label, error, hint, prefilled and bare behaviour and an axe run.

## Changelog

- 1.3.0 (2026-12-28)
