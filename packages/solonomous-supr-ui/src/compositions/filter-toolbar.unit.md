## What

The toolbar above a list: a search box, any number of single-choice filters, a Clear link, extra controls and actions at the end.

## Capabilities

- `search` with a value, a change handler, an accessible name, a placeholder and `highlighted`.
- `filters` with `id`, `label`, `value`, `allLabel`, `options`, `onChange` and `highlighted`.
- `highlighted` adds the `agent-ring` outline to a control.
- `clearTone` picks the Clear link's tone (`accent` by default, or `muted`).
- `children` for extra controls and `actions` pushed to the end.
- Every visible string and accessible name comes from props.

## Use it when / do not use it when

- Use it above a list whose search and filters the caller keeps in state or in the URL.
- Do not use it for filters that live in a table's own columns; the pack DataTable has those.
- Do not use it for a form that is submitted. Use `ui-composition:form`.

## Limitations

- Filters are single-choice only: no multi-select, date range or searchable list.
- No debounce: `search.onChange` runs on every change.
- The bare search input removes its outline and the box has no focus style, so keyboard focus shows no ring.
- An option whose value is `__all__`, or an empty string, reads as "all".
- It clears nothing itself; `onClear` does. It does not announce how many results are left.
- Used by the SuprWorks HRMS app only (commit 6162aeb).

## Changelog

- 1.2.0 (2026-12-28)
