## What

Interactive ARIA grid for many rows: it renders only the visible rows and moves by cell with the keyboard.

## Capabilities

- Generic over the row type; custom cell rendering.
- Fixed `height`, adjustable `rowHeight` (default 36 px), a `label` for the grid.

## Use it when / do not use it when

- Use it when the user must move through and act on the cells of a large data set.
- Use `DataTable` for sorting, filtering, paging or selection, and `DataTable virtualized` for a large table that is only read.
- Install `@tanstack/react-virtual`: it is an optional peer dependency that this component imports.

## Limitations

- No sorting, filtering, selection, editing, column resizing or pinned columns, and no empty or loading state.
- Controls inside cells keep their own tab stop, so a grid with controls has more than one.
- Keyboard movement scrolls both ways: the virtualizer scrolls rows, and the grid's `scrollLeft` is adjusted so the focused cell's column is fully visible.
- `onCellActivate` runs on Enter or F2, not on a click.
- Every row has the same fixed height, and rows are keyed by index, so state inside a cell stays with the position rather than the record.
- `height` is a number of pixels; the grid does not size itself to its container.
- Column keys must be unique, and `header` is a string.
- The package's tests for it include no axe check.

## Changelog

- 1.0.0 (2026-12-02)
