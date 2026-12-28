## What

The numbered step list above a multi-step form: finished steps, the current step and steps not reached yet.

## Capabilities

- `steps` (titles), `current` (0-based), `onPick` and `className`.
- `current` equal to the number of steps marks every step done.

## Use it when / do not use it when

- Use it above a form that is filled in one step at a time.
- Do not use it as tabs: later steps cannot be chosen. Use `ui-component:tabs`.
- It draws the list only. The form, its validation and moving forward belong to the caller.

## Limitations

- The state comes from the index alone: no error, optional or skipped step.
- Without `onPick`, a done step shows a decorative check, and its screen-reader-only text reads "Step n of m (done):".
- Titles are the list keys, so two steps with the same title collide.
- All steps stay on one row, whatever the width.
- "Steps", "Step n of m" and the go-back name are fixed English strings.
- Used by the SuprWorks HRMS app only (commit 6162aeb).

## Changelog

- 1.2.0 (2026-12-28)
