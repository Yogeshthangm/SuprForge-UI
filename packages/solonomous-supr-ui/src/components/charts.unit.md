## What

Area chart and grouped bar chart drawn as SVG without a chart library, with round axis ticks, a legend, a hover and keyboard read-out, and a data table alternative.

## Capabilities

- `AreaChart` and `BarChart` with several series and negative values.
- `dataTable`: `hidden` (screen readers only, the default), `toggle` (a button shows it) or `none`.
- `formatValue` for the tooltip, the point reader and the table; `legend`, `label`, `height` and `points` (area only).
- `niceScale` is exported for apps that draw their own axes.

## Use it when / do not use it when

- Use it for a trend or a comparison over a small set of labels.
- Use `ui-component:sparkline` for a trend inside a card, without axes.
- Do not use it for stacked, pie, scatter or time-scaled charts: there are none.

## Limitations

- The y-axis text uses its own short form (1.2k, 3M), not `formatValue`; the default number format is English.
- Dash patterns, marker shapes and hatches repeat after six series.
- The names of series are React keys, so they must be unique.
- A series with no data draws no path (the area chart renders an empty group for it). A value that is not finite gives invalid coordinates. Gaps are not drawn as gaps.
- Every interactive chart is one tab stop. There is no zoom, pan or animation.
- The tests run in jsdom, without layout. No axe check renders a chart in the component tests.

## Changelog

- 1.0.0 (2026-12-02)
