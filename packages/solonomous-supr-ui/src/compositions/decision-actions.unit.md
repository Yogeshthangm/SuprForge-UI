## What

An Approve button and a Reject button for a request, where Reject can first ask for a reason in a dialog.

## Capabilities

- `onApprove`, `onReject`, `approveLabel`, `rejectLabel`, `requireReasonOnReject`, `approveBlocked`, `pending`, `className`.

## Use it when / do not use it when

- Use it for a request with one approving and one rejecting outcome.
- Use `ConfirmDialog` to confirm one destructive action.

## Limitations

- Visible strings "Reason", "Enter a reason", "Could not reject. Try again." and "Cancel" are fixed English.
- The caller owns `pending`; the unit does not track a promise.
- The dialog's own Close (X) button stays visible while a request runs but has no effect.
- `className` is merged with the layout classes.

## Changelog

- 1.1.0 (2026-12-24)
