## What

A box for a failed load or action: what went wrong in the user's words, an optional explanation, an optional reference to quote to support, and a retry button.

## Capabilities

- `title`, `description`, `onRetry`, `retryLabel` (default "Try again"), `reference`, `actions`, `announce` and `className`.

## Use it when / do not use it when

- Use it in place of content that failed to load, or for a failed action that stays on screen.
- Use `announce="status"` for an error that was already visible.
- Use `ui-composition:load-problem` when the choice is between "not found" and "could not load".
- Do not use it for field errors. Use `ui-composition:form-field`.
- Do not use it for an inline notice. Use `ui-component:alert`.

## Limitations

- No app in this repository imports it directly (commit 6162aeb). The SuprWorks HRMS app shows it through `ui-composition:load-problem`.
- The title is not a heading, and it accepts a string only.
- The role covers the whole box, so its buttons are part of the announced region.
- The retry button has no pending state.
- "Reference:" is a fixed English string.
- It does not filter what it is given: a raw server message passed in is shown.

## Changelog

- 1.0.0 (2026-12-02)
