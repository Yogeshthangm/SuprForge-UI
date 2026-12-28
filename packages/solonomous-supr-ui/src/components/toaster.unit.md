## What

Toast notifications on Base UI Toast: the `Toaster` region that shows them, the `useToast()` hook, and an imperative `toast()` that can be called anywhere.

## Capabilities

- Tones neutral, accent, success, warning, danger and info.
- Title and description as nodes; one action per toast.
- `limit` (default 3; 0 or `Infinity` means no limit).

## Use it when / do not use it when

- Mount one `Toaster` in the root layout, and use `toast` for short feedback on something the user just did.
- Use `Alert` for a message that must stay on the page, `AlertDialog` or `useConfirm` for a decision, and field errors for form problems.
- Do not report success for a result that has not been confirmed.

## Limitations

- Toasts beyond `limit` are marked by Base UI (`data-limited`) and made inert, but this component has no style that hides them, so nothing in the package removes them from view.
- The tone is shown only as the colour of the bar or dot; there is no icon or tone text.
- The imperative API has no `toast.warning`, no promise form and no update of an open toast. Use `useToast()` for the warning and accent tones.
- `useToast()` returns new functions on every render.
- One manager per module instance: there are no separate toast areas on a page.
- The position (bottom right) has no prop. Base UI's swipe to dismiss is on, but there is no style that moves the toast with the finger.
- Open toasts are lost when the region's owner unmounts and another instance takes over.

## Changelog

- 1.0.0 (2026-12-02)
