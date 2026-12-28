## What

Rows of bars across dates, with arrows between bars. Bars are moved and resized by mouse, touch or keyboard.

## Capabilities

- Day and week zoom, several bars per row, groups, arrows, off days, progress, refusable moves and resizes, today's line.

## Use it when / do not use it when

- Use it for lengths, overlaps and order in time: tasks, projects, machines, people.
- Do not use it for a few dated items (a list says them better), or for hours of a day.

## Limitations

- A bar stays on its row: `rowId` in a change is always its own.
- The keyboard changes the last day, not the first; move the bar and then its end instead.
- Arrows are drawn and clicked with a mouse or a finger only: offer both another way, such as a form behind `onBarClick`. An arrow reaches only a bar that is drawn.
- Whole days only. Rows, bars and days are not virtualized: draw months, not decades.
- Arrows may pass behind bars. Row labels are cut to one line.

## Changelog

- 1.2.0 (2026-12-24)
