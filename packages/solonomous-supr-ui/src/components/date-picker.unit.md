## What

`DatePicker` and `DateRangePicker`: a text-field-looking trigger that opens a calendar in a popover and shows the chosen date in `en-IN` (for example "5 Dec 2026", or "5 Dec – 11 Dec 2026"). Values are date-only strings `YYYY-MM-DD`.

## Capabilities

- Single date and date range in forms, with min, max, disabled dates, presets and a clear button.

## Use it when / do not use it when

- Use it for a date or a period in a form or a filter bar.
- Do not use it for date and time, or when users must type the date.

## Limitations

- The date cannot be typed; it is chosen in the calendar.
- The clear button is a sibling of the trigger, and only the single `DatePicker` and the range picker show it when `clearable` is set and a value exists.
- The range picker holds the first pick as a draft; closing the popover discards it.

## Changelog

- 1.2.0 (2026-12-28)
