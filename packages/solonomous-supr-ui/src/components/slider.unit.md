## What

Horizontal slider for one number, on Base UI Slider, with an optional label and the current value above the track.

## Capabilities

- Controlled or uncontrolled; any range and step.
- Pointer and keyboard input from Base UI.
- Disabled state.

## Use it when / do not use it when

- Use it for an approximate number in a bounded range, where the position matters more than the exact digits.
- Use an `Input` with a field rule for an exact amount, and `ui-component:radio-group` or `ui-component:select` for a few named steps.

## Limitations

- One thumb only; no range of two values.
- Give it a `label` or an `aria-label`; with neither, the thumb has no accessible name.
- No `name`, so this component offers no form submission of its own, and no callback for the end of a drag.
- No value format, tick marks or vertical orientation.
- The control is 20 px high and the thumb 16 px at the default density, below a 24 px target.
- It shows no hint or error and is not one of the bound form fields.
- No test covers changing the value by keyboard or pointer, or `disabled`.

## Changelog

- 1.0.0 (2026-12-02)
