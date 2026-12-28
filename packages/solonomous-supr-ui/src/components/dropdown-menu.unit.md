## What

Dropdown menu on Base UI Menu: a button opens a list of actions with keyboard navigation, typeahead, nested submenus, groups, separators and shortcuts.

## Capabilities

- Items with icon, shortcut text, danger and disabled states.
- `align`, `side` and `material`.

## Use it when / do not use it when

- Use it for a list of actions behind a button, such as row actions or an account menu.
- Use `ui-component:select` to choose a value, and `ui-component:popover` for free content.
- Use `ui-component:context-menu` when the menu belongs to an area without a button.

## Limitations

- Uncontrolled: no `open` prop and no open change callback.
- Action items only: no checkbox, radio or link items.
- On an item with a submenu, `danger`, `shortcut` and `onSelect` are ignored.
- Shortcut text is shown only, not bound.
- Items are keyed by position, so the list should not be reordered while it is open.
- The tests cover keyboard use, submenus and the header in jsdom; `dropdown-menu.test.tsx` adds selection, disabled items and an axe run on the open menu.

## Changelog

- 1.0.1 (2026-12-11)
