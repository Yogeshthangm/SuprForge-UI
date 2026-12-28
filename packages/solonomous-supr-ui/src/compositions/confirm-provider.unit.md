## What

`ConfirmProvider` hosts one confirmation dialog for everything below it, and `useConfirm()` returns a function that asks and resolves to true or false: `await confirm({ title, body, variant })`.

## Capabilities

- `useConfirm()` throws without a provider; `useMaybeConfirm()` returns null instead, for components that only sometimes ask.
- Two names for the same options: `body` or `description`, `variant` or `tone`. When both are given, `body` and `variant` win.
- Tones `primary` (default), `danger`, `warning` and `info`.
- `confirmLabel` defaults to "Confirm" ("OK" for `info`); `cancelLabel` defaults to "Cancel".

## Use it when / do not use it when

- Use it for actions that need a yes before they run (deactivate, sign out, create a link). Mount one provider per app.
- Required above a `ui-composition:form` that passes `confirm`, and above any use of `useUnsavedChanges`.
- Use `ui-composition:confirm-dialog` for a question that belongs to one trigger in the markup.
- Do not use it for a confirmation that needs a typed word.

## Limitations

- One question at a time, and false does not say why: cancelled, replaced by another question, or unmounted.
- `wide` is accepted for old call sites and has no effect.
- The body is rendered in the dialog's description, a paragraph, so it must be phrasing content.
- The dialog closes as soon as it is answered: no pending state and no error state.
- The `info` tone still shows a Cancel button.
- Used by the SuprWorks HRMS app only (commit 6162aeb).

## Changelog

- 1.1.1 (2026-12-08)
