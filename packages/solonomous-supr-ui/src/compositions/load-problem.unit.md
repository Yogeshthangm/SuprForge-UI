## What

What a screen shows when its record could not be read: either "not found" with a way back, or an error with Retry.

## Capabilities

- `kind="not-found"`: `title`, `description` and `action`, all required.
- `kind="error"`: `message` and `onRetry`, both required; `retryLabel` defaults to "Retry".
- `className` on both.

## Use it when / do not use it when

- Use it for a screen whose record is missing (another workspace's id, an old link) or failed to load.
- Do not use it for an empty list. Use `ui-composition:empty-state`.
- Use `ui-composition:error-state` directly when an error needs a description, a reference or extra actions.

## Limitations

- The error kind has no description, reference or extra actions, and always has a retry button.
- The not-found kind is not announced, uses the dashed default variant and has an `h2` title; neither the variant nor the heading level can be changed.
- It does not decide which kind applies. The caller reads the failure.
- Used by the SuprWorks HRMS app only (commit 6162aeb).

## Changelog

- 1.0.1 (2026-12-08)
