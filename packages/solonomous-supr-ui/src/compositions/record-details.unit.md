## What

A list of label and value rows for one record, divided by thin lines.

## Capabilities

- `items` of `{ key, label, value }`, where label and value accept nodes; `as`; `className`.
- Every visible string comes from `items`.

## Use it when / do not use it when

- Use it for the facts of one record in a dialog, a card or a detail page.
- Use `as="div"` only where a description list is not allowed.
- Do not use it for several records. Use the pack DataTable.

## Limitations

- Always two columns: rows do not stack on narrow screens, and a long value without spaces is not broken.
- With `as="div"` there is no programmatic link between a label and its value.
- An empty value gets no placeholder, and an empty `items` renders an empty list.
- Used by the SuprWorks HRMS app only (commit 6162aeb).

## Changelog

- 1.0.0 (2026-12-02)
