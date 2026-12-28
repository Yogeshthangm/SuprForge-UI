## What

The static table primitives: `Table`, `TableCaption`, `TableHeader`, `TableBody`, `TableFooter`, `TableRow`, `TableHead` and `TableCell`, the native table elements with the kit's table look, for a table whose rows the screen writes out.

## Capabilities

- Row headers (`<TableHead scope="row">`), several `TableBody` row groups, footer rows with totals, `colSpan` and `rowSpan`.
- A class per row, cell or header cell, for example a highlighted lowest price.
- A named, focusable scroll frame for a table wider than the screen.

## Use it when / do not use it when

- Use it for a table whose rows the screen writes out: totals in a footer, row headers, a comparison with records as columns.
- Use `DataTableCore` or `DataTable` (`ui-component:data-table`) for a list of records from column definitions, with sorting, search, paging or selection.
- Give every table a name: a `TableCaption`, and `scrollLabel` with the same text so the frame can be scrolled by keyboard.

## Limitations

- No sorting, filtering, paging, selection, virtualization or empty state: it renders what it is given.
- The caption text is for assistive technology only. Title a table visibly with a heading or a card title.
- No compact density.
- The frame's " (scrollable)" is fixed English.
- A table with neither `scrollLabel` nor `aria-label` has a plain frame that a keyboard cannot scroll when it is wider than the screen.
- `table.test.tsx` runs in jsdom: it covers the roles (column headers, row headers, row groups, the footer), the scroll region and its name, the class contract against DataTableCore's own elements, className, attribute and ref passthrough, the barrel export, and axe on a frame that overflows and on two tables in sections named like them. `capability-isolation.test.ts` checks that it imports neither TanStack Table nor a data-table module.

## Changelog

- 1.1.0 (2026-12-28)
