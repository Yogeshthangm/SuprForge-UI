## What

Forms on TanStack Form with the pack's fields: `useSuprForm`, the `Form` element, its submit button, and helpers for server errors, validation timing, unsaved changes and reading values.

## Capabilities

- `Form`: `labels` for the summary, `label` (accessible name), `attention`, `confirm` and `className`.
- `confirm` takes a title, a confirm label, a variant, a note and the fields to compare, each with an optional `show` formatter.
- `useUnsavedChanges(dirty)`: the browser's leave warning while dirty, and a guard that asks "Discard unsaved changes?".
- `useFormDirty(form)`, `useWatch({ name, form? })`, `withForm` and `blurThenChangeLogic`.
- `SubmitButton` takes `pendingLabel`, `variant`, `size`, `shape`, `padding`, `className` and `disabled`.

## Use it when / do not use it when

- Use it for any form that validates and submits.
- Wrap submit controls in `form.AppForm`, or place them inside `Form`.
- Add `ui-composition:confirm-provider` above a form that passes `confirm` or uses `useUnsavedChanges`, and `ui-component:toaster` for `attention`.
- Do not use it for live filters. Use `ui-composition:filter-toolbar`.

## Limitations

- Focus does not move when the first invalid field is a `SelectField`, a `PasswordField` or a custom `FormField`: their label is the first element marked invalid, and it holds no control. A `CheckboxField` is not marked invalid at all.
- With a form-level schema validator, the default problem list also shows a stray "Invalid value" entry. The `attention` alert does not.
- `zod` is the caller's dependency; the package reads only the Standard Schema interface.
- A `Form` with `confirm` throws on submit when no provider is above it.
- The unsaved-changes guard covers closing and reloading the page and the calls you wrap. It does not intercept router links or the Back button.
- A server error for a field that is not rendered is shown nowhere.
- The change list compares values as text, so objects and arrays need a `show` function. Fields with the same label collide.
- Only `PasswordField` is kept out of the change list; another sensitive field must be left out of `labels` and `confirm.fields`.
- The summary, alert, toast, change list and guard texts are fixed English strings, and summary entries are not links to their fields.
- The form's types are loosened internally: a validator schema's input is not compared with the form values.
- Used by the SuprWorks HRMS app only (commit 6162aeb).

## Changelog

- 1.0.0 (2026-12-02)
