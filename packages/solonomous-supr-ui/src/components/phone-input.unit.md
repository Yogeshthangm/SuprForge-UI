## What

A text box for a phone number with a fixed, non-editable country-code prefix. Its value is the national number only.

## Capabilities

- Controlled or uncontrolled national number; paste normalisation; works in `FormField`; `name` for native forms; `controlSize`.

## Use it when / do not use it when

- Use it for mobile and phone numbers in forms.
- Do not use it for free-form international numbers with spaces or a '+' (use `RuleInput` rule "phone").

## Limitations

- The country code is a fixed label, not a picker.
- Only +91 has a full national-number rule; other codes accept digits up to 15.
- The label, hint and error come from `FormField`, not from the component.

## Changelog

- 1.1.0 (2026-12-28)
