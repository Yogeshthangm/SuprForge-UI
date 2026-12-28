## What

`FormField`, the label, hint and error layout of one form row, and the fields bound to a TanStack form: `TextField`, `TextareaField`, `SelectField`, `RuleField`, `CheckboxField` and `DropdownField` (from 1.1.0). It also holds the form contexts and `toFieldMessages`.

## Capabilities

- `label`, `hint`, `required`, `placeholder` and `disabled` on the bound fields, with the exceptions below.
- `TextField` takes `type` and `autoComplete`; `TextareaField` takes `rows`; `SelectField` takes `options` and `noneLabel`; `RuleField` takes `rule`, `variant` (`text`, `date`, `time`) and `autoComplete`.
- `useFieldContext` and `useFormContext` for fields of your own.
- `DropdownField`: every choice field (fixed options, managed list, master data; single or multiple; add new in place) bound to the form (from 1.1.0).
- `SelectField` drawn with `ui-component:dropdown`, so its long lists get the search box (from 1.1.0).

## Use it when / do not use it when

- Inside `ui-composition:form`, use the bound fields through `form.AppField` (`f.TextField` and so on).
- Use `FormField` for a control that has no bound field, such as a date picker or a slider.
- Use `RuleField` in place of `TextField` for any box with a field rule: `TextField` has no typing filter and no cap.
- Do not use the bound fields outside a form made with `useSuprForm`: they need its context.

## Limitations

- No app in this repository imports `FormField` directly; the SuprWorks HRMS app uses the bound fields through `form.AppField` (commit 6162aeb).
- No bound field for a switch, radio group, slider, file or number value. A searchable or multiple choice is bound through `DropdownField`, not through a combobox field of its own.
- `DropdownField` is tested in `components/__tests__/dropdown.test.tsx` (the dropdown's tests), not in this folder's tests.
- `TextField` accepts `type="number"`, with no rule applied.
- `SelectField` puts its id, description and invalid attributes on a wrapper `div`. The combobox gets its name from `aria-label` and has its own `aria-invalid`, but the hint and error are not tied to it and the visible label does not focus it.
- `SelectField`, `CheckboxField` and a date or time `RuleField` do not report blur when the user leaves without choosing, so an untouched one shows its error only after a submit attempt.
- `CheckboxField` ignores `required` and `placeholder`, does not tie its hint or error to the checkbox, and does not mark it invalid.
- With an error, the fields built on the pack input hide the hint; `FormField` shows both.
- Only the first error of a field is shown.

## Changelog

- 2.0.0 (2026-12-11)
