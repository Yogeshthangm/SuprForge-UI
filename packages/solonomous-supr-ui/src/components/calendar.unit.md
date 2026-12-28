## What

A month grid of dates, for picking one date or a date range. Values are date-only strings `YYYY-MM-DD` (local calendar dates).

## Capabilities

- Single date and date range; keyboard and pointer; disabled dates; any locale; month and year selectors (1.1.0).

## Use it when / do not use it when

- Use it inline, or through `ui-component:date-picker` in a form.
- Do not use it for time of day, or for typing a date into a text box.

## Limitations

- One month at a time. The month and year selectors are opt-in on a bare calendar; without them PageUp/PageDown and the arrow buttons move.
- The year selector is a plain list (up to 200 years without `min` and `max`), reached by its typeahead or the arrows; it has no search box.
- The selectors' labels ("Month", "Year") are English; the month names follow `locale`.
- No hover preview of a range before the second pick.
- Week start is Monday or Sunday only.

## Changelog

- 1.2.0 (2026-12-28)
