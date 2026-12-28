## What

A drop-down list of times on the kit Select. The value is a 24-hour "HH:mm" string; the list shows the 12-hour `en-IN` form ("9:30 am").

## Capabilities

- Controlled or uncontrolled; min / max / step; native form submission through `name`; all Select keyboard behaviour.
- The helpers `timeOptions` and `formatTime12` are exported.

## Use it when / do not use it when

- Use it to choose a time of day on a regular grid.
- Do not use it for a free-typed time or a duration, nor for a date (use `ui-component:date-picker`).
- In a kit form, `RuleField variant="time"` renders it in a field row.

## Limitations

- No seconds, no 24-hour display, no free typing.
- The label text depends on the runtime `Intl` data; the space before am / pm is normalised to a plain space.

## Changelog

- 1.1.0 (2026-12-11)
