## What

Context menu on Base UI ContextMenu, opened on an area by right-click, long press or the keyboard; same entries (and nested submenus) as DropdownMenu.

## Capabilities

- Items with icon, shortcut text, danger and disabled states, separators, groups and nested submenus.
- `material` for the popup surface and `className` for the area.

## Use it when / do not use it when

- Use it for actions on an area that has no visible menu button.
- Set `focusable={false}` when the area already holds a focusable element.
- Use `ui-component:dropdown-menu` when a visible button should open the menu.

## Limitations

- Uncontrolled: no `open` prop and no open change callback.
- The menu holds action items only: no checkbox, radio or link items.
- Shortcut text is shown only, not bound.
- The tests cover right-click, the keys, selection and Escape in jsdom, with axe checks on the closed area and the open menu. They do not test a long press.

## Changelog

- 1.0.1 (2026-12-11)
