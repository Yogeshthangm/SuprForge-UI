## What

A row of single-digit boxes for a one-time code, over Base UI OTPField. Typing, autofill and paste are filtered to digits.

## Capabilities

- Controlled or uncontrolled; disabled, read-only, required; `aria-invalid` and `aria-describedby` for `FormField`.
- Backspace clears and moves back; arrow keys move between boxes (Base UI).

## Use it when / do not use it when

- Use it to enter a short numeric verification code.
- Do not use it for a password or an alphanumeric code (use `RuleInput` rule `codeAlnum`).

## Limitations

- Digits only; no masking option is exposed.
- The first box's visible label must come from the caller (`FormField` label points at the root id), the built-in label is screen-reader only.

## Changelog

- 1.1.0 (2026-12-28)
