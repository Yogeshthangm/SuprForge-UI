## What

Tiny SVG trend line with a soft fill. The module also exports the chart tone helpers `toneColor` and `toneInk` and the `ChartTone` type.

## Capabilities

- Tones accent, success, warning, danger, info and chart colours 1 to 6.
- Decorative or labelled.
- No chart library.

## Use it when / do not use it when

- Use it for the shape of a trend beside a figure that is also given as text.
- Use `AreaChart` or `BarChart` when the reader needs values, axes, a legend or a data table.

## Limitations

- Fewer than two points render nothing, even with a `label`.
- No axes, points, tooltip or text alternative for the values; `label` is the only description.
- Values are not checked: a `NaN` or infinite value gives an invalid path.
- If every value is the same, the line lies on the bottom edge.
- `width` sets only the drawing box, not the rendered width.
- The package barrel exports `Sparkline`, `toneColor` and `ChartTone`; `toneInk` comes from the subpath `components/sparkline`.
- It has no data-slot attribute.

## Changelog

- 1.0.0 (2026-12-02)
