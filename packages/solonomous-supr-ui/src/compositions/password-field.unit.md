## What

`PasswordInput`, a password box with an eye button that shows or hides what was typed, and `PasswordField`, the same box bound to a TanStack form.

## Capabilities

- `PasswordInput`: the pack input's props except `type`, plus a `ref`.
- `PasswordField`: `label`, `hint`, `required`, `disabled`, `placeholder` and `autoComplete` (`current-password` by default, or `new-password`).

## Use it when / do not use it when

- In a form made with `useSuprForm`, use it as `f.PasswordField`.
- Use `PasswordInput` on its own outside a form, with its label supplied by the caller.
- Do not use a text field with `type="password"` for a password in a form that confirms changes: only `PasswordField` is kept out of the change list.

## Limitations

- No strength meter, caps-lock hint or rules list.
- "Show password" and "Hide password" are fixed English strings. The label and `aria-pressed` both change with the state.
- The button is centred on the whole `PasswordInput`, so passing it a `label`, `hint` or `error` moves the button away from the box. Use `PasswordField` or `FormField` for those.
- `PasswordField` does not expose the length cap. The native cap cuts a longer paste without a message.
- Only the first error is shown.
- `PasswordField` is used by three SuprWorks HRMS screens. Nothing outside the package imports `PasswordInput` (commit 6162aeb).

## Changelog

- 1.0.1 (2026-12-08)
