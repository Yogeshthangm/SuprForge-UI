## What

`RuleInput` and `RuleTextarea`: text boxes that declare a field rule. The rule's typing filter and length cap run on every change, typed or pasted. From 2.0.0 `RuleInput` with `variant="date"` is the kit date picker and with `variant="time"` the kit time picker, in the same field row.

## Capabilities

- Thirteen rules: `name`, `personName`, `email`, `phone`, `amount`, `integer`, `date`, `text`, `subject`, `search`, `prompt`, `notes` and `code`.
- The pack input's `label`, `hint`, `error`, `controlSize` and `prefilled` pass through, as do its other attributes and a `ref`.

## Use it when / do not use it when

- Use it for a typed box outside a TanStack form.
- Inside `ui-composition:form` use the bound `RuleField`, which is this input wired to the field.
- Do not use it for a password. Use `ui-composition:password-field`.
- Do not use it for a closed list of values. Use `ui-component:select`.

## Limitations

- It filters and caps; it does not validate and does not normalise. The caller runs `normalizeRule(rule, value)` at submit.
- There is no rule for PAN, GSTIN, IFSC, Aadhaar, pincode, percent, year or URL. `packages/solonomous-supr-field-rules` is a separate rule set that this package does not use.
- A paste is filtered by the rule first, inserted at the caret, then capped; the native `maxLength` still caps typing.
- The date and time pickers cannot be typed into, and take no `ref`, `look`, `autoComplete` or DOM event handler but `onBlur` (`onFocus`, `onKeyDown` and the rest are dropped); `onBlur` gets the trigger's blur event, not an input's. The bound `RuleField` marks the field left when a value is chosen or cleared, not when a picker is opened and dismissed. The time picker takes no `aria-labelledby` (the kit `Select` names its trigger with `aria-label`).
- Once the time list has been opened its listbox keeps the label as its name in the page, so a test finds the trigger by role (`combobox`), not by label text.
- Unit tests choose a value with `chooseDate` and `chooseTime` from `@solonomous/solonomous-supr-ui/testing`.
- The `integer` rule is capped at 4 digits. The `amount` filter drops a minus sign.
- `RuleTextarea` applies no `inputMode`, and nothing in this repository outside the package imports it (commit 6162aeb).
- `RuleInput` is imported directly by one SuprWorks HRMS screen. Other uses go through `RuleField` and `ui-composition:filter-toolbar`.

## Changelog

- 2.0.0 (2026-12-11)
