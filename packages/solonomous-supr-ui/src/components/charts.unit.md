## What

Area chart and bar chart (bars grouped, or one per label) drawn as SVG without a chart library, with round axis ticks, a legend, a hover and keyboard read-out, and a data table alternative.

## Capabilities

- `AreaChart` and `BarChart` with several series and negative values.
- `BarChart` with `layout="single"`: one bar per label, for series that share the labels between them, such as what was sold and then what is forecast. A series holds `null` at the labels that are not its own: no bar, and the tooltip, the point reader and the table leave it out.
- `BarChart` `maxLabels`: the most labels written along the x axis (default 12), or `{narrow, wide}`: `narrow` counts where the chart itself is under 32rem wide.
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
- A series with no data draws no path (the area chart renders an empty group for it). A value that is not finite gives invalid coordinates. Gaps are not drawn as gaps. Only a `BarChart` takes `null`; with `single`, two values at one label are drawn over each other.
- Every interactive chart is one tab stop. There is no zoom, pan or animation.
- The tests run in jsdom, without layout. No axe check renders a chart in the component tests.

## Changelog

- 1.2.0 (2026-12-25)
