## What

A month of dated items: a grid of six weeks, or a list of the days that have items where there is little room.

## Capabilities

- Month grid and list, items over several days, overflow popover, week start on Monday or Sunday, tones, disabled items.

## Use it when / do not use it when

- Use it to show items on their days, on a page or in a dashboard panel.
- Do not use it to pick a date (use `ui-component:date-picker`), or to compare lengths and overlaps (use `ui-component:timeline`).

## Limitations

- An item over several days is repeated on each day, not drawn as one bar.
- No week or day view with hours, and no dragging.
- Times are shown in the Indian 12-hour form whatever the `locale`.
- The server draws the grid; a narrow place changes to the list once it is measured in the browser.

## Changelog

- 1.0.0 (2026-12-24)
