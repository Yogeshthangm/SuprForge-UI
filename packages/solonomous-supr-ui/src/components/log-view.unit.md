## What

`LogView`: a program's output (a build log, an app's log) in a fixed-width block that scrolls both ways.

## Capabilities

- `text`, `label`, `follow` (default false), `emptyText` (default "Nothing yet.") and `className`.

## Use it when / do not use it when

- Use it for output as a program wrote it. Do not use it for messages to a person, or for a list of events with fields (use a table).

## Limitations

- Colours in the log are dropped, not shown.
- Lines do not wrap; long ones scroll sideways.
- The whole text is one node: the caller limits its size (a few megabytes slow the page).

## Changelog

- 1.0.0 (2026-12-24)
