## What

The entries of a menu: items with an icon and a shortcut hint, separators, labelled groups and nested submenus. The module holds the `MenuItem` type, the `MenuItems` renderer and the class helpers of the menu popup, row and separator.

## Capabilities

- Icon, shortcut text, `danger` and `disabled` on an item; `disabled` on a submenu trigger.
- `current` on an item: `aria-current="page"` on its `menuitem`, for an entry that points at the page already shown (from 1.1.0).
- A closing submenu is hidden from roles, pointer and focus through its close animation (from 1.1.0; KNOWN-ISSUES.md BU-3); focus goes to its row in the parent menu, or to the menu's own focus target when an item chosen in it closes the whole menu (from 1.1.0, FP-3 review M1).
- Groups and separators at any level, and submenus inside submenus.
- Exports `MenuItem`, `MenuItems`, `menuPopupClass`, `menuItemClass` and `menuSeparatorClass`. The package barrel exports only the `MenuItem` type.

## Use it when / do not use it when

- Use the `MenuItem` type to describe the entries passed to `DropdownMenu` or `ContextMenu`.
- Use the renderer and class helpers only to build another menu on Base UI Menu inside this package.
- Do not render `MenuItems` outside a Base UI Menu or ContextMenu popup: its parts need that context.
- Do not use it for navigation links. An entry has no `href`.

## Limitations

- No checkbox items, radio items or links.
- `label` is a string; `shortcut` is display text only. Nothing listens for the keys, and the text is inside the menu item, so it is part of the item's content.
- `shortcut` and `danger` are ignored on an entry that opens a submenu, and its `onSelect` is not called.
- The icon is rendered as given, without `aria-hidden`.
- Entries are keyed by their index, not by an id.
- It is exercised only through `DropdownMenu` and `ContextMenu`; it has no test file of its own.

## Changelog

- 1.1.0 (2026-12-11)
