## What

A `timer` that shows the days, hours, minutes and seconds left until an ISO date-time, and a label when it is over.

## Capabilities

- Live countdowns with a polite, minute-level announcement.

## Use it when / do not use it when

- Use it for a deadline or a start time. Do not use it for elapsed time or a stopwatch.

## Limitations

- An invalid `to` renders an empty timer, never calls `onComplete`, and warns in development.
- Visibility is the page's, not the element's scroll position.

## Changelog

- 1.0.0 (2026-12-05)
