## What

A numeric box with Decrease and Increase buttons over Base UI NumberField; the value is a number or null.

## Capabilities

- Controlled or uncontrolled; min/max/step; currency and percent; `FormField` aria props.

## Use it when / do not use it when

- Use it for quantities, amounts and rates the user may step.
- Do not use it for codes or identifiers (phone, PIN, account number); use `RuleInput`.

## Limitations

- Percent is 0-100, never 0-1.
- Currency is INR only.
- Locale is fixed to `en-IN`.

## Changelog

- 1.1.0 (2026-12-28)
