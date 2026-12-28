## What

A modal question before a consequential action: a title, an optional description, a Cancel button and a confirm button that names the action.

## Capabilities

- Controlled through `open` and `onOpenChange`, or uncontrolled through a `trigger` element.
- `tone`: `danger` (default) or `accent`. Danger gives the danger button, accent the primary one.
- `title` and `description` accept nodes. `confirmLabel` is required. `cancelLabel` defaults to "Cancel".

## Use it when / do not use it when

- Use it where the question sits beside its trigger in the markup, with a fixed title and label.
- Use `ui-composition:confirm-provider` when code needs to await the answer, or when one provider should serve the whole app.
- Do not use it for a form or other content. Use `ui-component:dialog`.

## Limitations

- No app in this repository imports it (commit 6162aeb). The SuprWorks HRMS app asks through `ui-composition:confirm-provider`.
- It adds no behaviour to `ui-component:alert-dialog`, whose own default tone is also `danger`.
- The dialog closes on confirm without waiting: there is no pending state, and an error from `onConfirm` cannot be shown inside it.
- The description is rendered in the dialog's description element; there is no slot for other content.
- No typed-word confirmation.

## Changelog

- 1.1.0 (2026-12-05)
