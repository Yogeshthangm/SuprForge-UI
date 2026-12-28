## What

Command palette on direct Base UI: a modal dialog with a search field and a grouped list of commands, run with Enter or a click.

## Capabilities

- Groups in the order they first appear, descriptions, icons and shortcut text.
- `backdrop="blur"`, `width`, `top`, `maxHeight`, `searchSize`, `rows`, `groupLabel`, `highlight`, `reserveIconSpace` and `classNames` per part.
- `title` (accessible name) and `emptyMessage`.
- `current` on a command: `aria-current="page"` on its option (from 1.2.0).

## Use it when / do not use it when

- Use it to jump to a destination or run an action by name.
- Use `ui-component:combobox` to pick a value in a form.
- For a glass look, the source advises `backdrop="blur"` with the solid panel, not a translucent `material`, whose filter costs time on the first frame.

## Limitations

- It binds no key to open itself; the app does.
- `shortcut` is shown only, not bound.
- There is no fuzzy matching, ranking or disabled command.
- It holds its own copy of the Tab containment instead of `containModalTab`.
- `classNames` are appended without merging, so overriding a property the palette sets needs Tailwind's `!`.
- The tests cover keyboard and ARIA in jsdom, including `aria-modal`, and run axe on the open palette.

## Changelog

- 1.3.0 (2026-12-28)
