## What

NotificationList shows notifications with unread state and relative times; NotificationMenu is a bell button with a count badge that opens the list in a popover.

## Capabilities

- Unread state, mark one or all as read, empty state, view-all link, fixed reference time.

## Use it when / do not use it when

- Use it for a header bell and an inbox panel.
- Do not use it for transient messages (use the toaster).

## Limitations

- The unread state is owned by the caller; the component only reports `onMarkRead` and `onMarkAllRead`.
- Relative labels are computed at render, they do not tick.

## Changelog

- 1.0.0 (2026-12-05)
