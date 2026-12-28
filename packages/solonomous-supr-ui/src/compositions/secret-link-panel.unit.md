## What

A panel that shows a link for someone to pass on (a single-use password link), with its expiry and a Copy button.

## Capabilities

- `title`, `url`, `expiresAt` (ISO timestamp), `instruction`, `notice`, `username` and `className`.
- `username` (the account the link is for) is shown and copied with the link, so the person passes on one thing.
- The `notice` slot lets a demo say plainly that its link does nothing.

## Use it when / do not use it when

- Use it once, right after the link is made, for a link the person must pass on themselves.
- Mount one `ui-component:toaster` in the app; the copy feedback goes through it.
- Do not use it for a link that stays available: its text says the link works once and is shown only now.

## Limitations

- It states that the link works once, expires and is shown only now. It enforces none of these; the server must.
- That sentence, the button and toast texts and the "Username:" and "Password link:" labels are fixed English, and the date locale is fixed to `en-IN`.
- The date uses the time zone where the code runs, and an invalid `expiresAt` shows as an invalid date.
- The link is visible text until the caller removes the panel.
- The heading is always an `h2`.
- Used by the SuprWorks HRMS app only (commit 6162aeb).

## Changelog

- 1.1.0 (2026-12-12)
