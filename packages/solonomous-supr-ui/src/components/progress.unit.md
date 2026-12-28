## What

Horizontal progress bar on Base UI Progress, with an optional label and the percentage beside it.

## Capabilities

- Any `max`; the percentage follows it.
- Indeterminate through `value={null}`.
- Optional visible label with the percentage.

## Use it when / do not use it when

- Use it when the amount done is known and worth showing, such as an upload or a multi-record job.
- Use `ui-component:spinner` when nothing is known about the amount, and `ui-component:skeleton` for content that has not arrived.
- Do not use it as a meter for a static measurement such as disk use: its role says progress.

## Limitations

- Without `label` the bar has no accessible name. There is no `aria-label` prop.
- Indeterminate has no look of its own: Base UI sets no width for it and this component adds no style or animation, so no partial fill tells the user that work goes on.
- The value text is always a percentage; there is no format prop.
- One size, one tone. No vertical or segmented form.
- No test covers `value={null}` or a custom `max`.

## Changelog

- 1.0.0 (2026-12-02)
