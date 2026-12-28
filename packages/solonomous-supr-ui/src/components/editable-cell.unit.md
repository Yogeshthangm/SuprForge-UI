## What

A table cell that is edited where it stands. `EditableTextCell` opens a text box over the value; `EditableChoiceCell` opens any kit picker (a date, a dropdown). Until it is opened it is the value and nothing else.

## Capabilities

- Typed values with a check and a message; chosen values with any kit picker.
- What is missing, what was changed, and a read-only form of the same cell (plain text, no tab stop).
- Left or right aligned; mouse, touch, keyboard and screen reader.

## Use it when / do not use it when

- Use it in a `DataTable` whose rows a person corrects, or in a list of values on a phone.
- Do not use it for one record with many fields: a form says what is required and saves once.

## Limitations

- One cell is open at a time by habit, not by rule: a cell closes when the person leaves it.
- `children` replace the text shown and must hold no control, because the whole cell is a button.
- It does not move from cell to cell with the arrow keys; Tab goes through them in order.
- The caller must not reorder rows while a cell is open: an open cell can be found by `data-slot="editable-cell-editor"`.

## Changelog

- 1.0.1 (2026-12-24)
