## What

A list (`ItemList`) of rows (`ListRow`) with a leading tile, a title, a muted line, badges and a trailing slot; a row can be a link or a button.

## Capabilities

- `leading`, `title`, `meta`, `badges`, `trailing`, `href`, `linkRender`, `onClick`, `className`.

## Use it when / do not use it when

- Use it for a short list of records that may open a detail page.
- Use the pack DataTable for sortable columns, and `RecordDetails` for the facts of one record.

## Limitations

- A link wins over `onClick`; a row cannot be both.
- Only the title is a tab stop for the row action.
- The row has no selected, disabled or drag state.

## Changelog

- 1.0.0 (2026-12-05)
