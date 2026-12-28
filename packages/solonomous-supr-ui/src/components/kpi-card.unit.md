## What

KPI card: a label, one large figure and an optional line that says how much it changed (the delta), with an optional icon and sparkline, on the shared material recipe. The module also exports `MetricCard`, the same card with a neutral delta and no arrow.

## Capabilities

- `label`, `value` and `delta` take any React node; `icon` is optional.
- Delta tones `success`, `danger`, `neutral`, `positive` and `negative`.
- Materials `solid`, `frosted`, `glass` and `floating`; variants default and `inset`.
- `MetricCard` takes `variant="surface"` or `"inset"` and has no trend or material.

## Use it when / do not use it when

- Use it for one headline figure, with or without its change and a short trend.
- Use `MetricCard` when the change line is plain information rather than good or bad news.
- Do not use it for a chart that must be read: the trend is decorative here. Use `AreaChart` or `BarChart`.
- Do not use it as a link or a button. It is not interactive.

## Limitations

- Without `deltaTone`, a node delta is shown as `success`, with the up arrow, because its text cannot be read. Pass `deltaTone` for a node.
- A node label gives the section no accessible name.
- Every card with a string label is a region landmark, so a page with many cards has many landmarks. There is no prop to change that.
- The direction of the delta is not given as text beyond the delta itself: the arrow is hidden from assistive technology.
- `material` sets `data-material` but has no visual effect on the `inset` variant.
- The label is a `span`, not a heading.
- `SurfaceMaterial` is exported but deprecated; use `Material`.

## Changelog

- 1.0.0 (2026-12-02)
