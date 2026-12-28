## What

The full data table: sorting, search and column filters, pagination, row selection with bulk actions, and a virtualized body for large data, every capability composed over the core table.

## Capabilities

- Controlled sorting (`sorting`, `onSortingChange`, `manualSorting`) and `paginate={false}` for lists a server sorts and pages.
- Column filters of type `text` and `select`; global search, or `globalFilter` from the caller.
- `onRowClick` by click or Enter, `emptyMessage` with `emptyPlacement`, `caption` or `ariaLabel`, `rowTone`, `density`, `toolbar` and `showRowCount`.
- `selectable` with unique checkbox names and "select all matching rows".
- `virtualized`, with a height and a row height.

## Use it when / do not use it when

- Use it for a table of records that needs most of these capabilities.
- Import `data-table/core` and single capabilities when it needs few, so that the rest is not shipped.
- Use `ui-component:virtual-grid` for an interactive grid with cell navigation.
- Use `ui-component:table` (the static `Table` parts) for a table whose rows are written out, with row headers, several row groups or footer rows with totals.
- Pass `getRowId` whenever rows are selected: the default id is the row's index.

## Limitations

- Rows are treated as immutable: an object changed in place keeps its old search text.
- Page, selection, column filters and the built-in search text are internal state.
- No column resizing, reordering, hiding, pinning or grouping, no row expansion, and one header row.
- A derived `select` filter stops collecting options at 100 distinct values.
- `width` is applied only by the virtualized body, whose rows have a fixed height. `emptyPlacement` does not apply there.
- It imports the virtual capability, which needs the optional peer dependency `@tanstack/react-virtual`.
- Control texts are fixed English, and so is the frame's " (scrollable)".
- A table with neither `ariaLabel` nor `caption` has no focusable frame: when it is wider than the screen, a keyboard cannot scroll it. Give every table a name.
- Every named table has one tab stop more (its frame, before its own controls), also when it is not wider than the screen.
- The tests run in jsdom and compare sorting and search with TanStack's own results. `data-table.test.tsx` also covers a change of `filterOptions` alone and runs axe on a table with a select filter. `data-table-scroll-focus.test.tsx` gives the frame a phone's sizes so that axe checks a frame that overflows.

## Changelog

- 1.2.0 (2026-12-28)
