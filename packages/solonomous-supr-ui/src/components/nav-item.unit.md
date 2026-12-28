## What

One entry of a rail or sidebar: an optional icon, a label and an optional badge, as a link or a button. It marks the current page and can collapse to its icon.

## Capabilities

- Link, button or any router link through `render`.
- With or without an icon; any React node as a badge.
- Sizes `default` and `row`, and the Atlas Glass sizes `rail`, `submenu` and `pill`; a collapsed state.
- An unstyled size whose whole look is the caller's Tailwind classes (from 1.3.0)

## Use it when / do not use it when

- Use it for the entries of a sidebar, a rail or a navigation panel.
- Use `render` with a router link so navigation stays client-side.
- Do not use it for tabs or a view switch (use `ui-component:tabs` or `ui-component:toggle-group`), and do not use it as a general button.

## Limitations

- No disabled state.
- While collapsed, the badge's content is not shown, and the dot is not announced: the accessible name is the label alone.
- The collapsed hint is the native `title` attribute, not `ui-component:tooltip`. `SidebarRailItem` in `DualSidebar` is the rail entry that uses the tooltip. `size="rail"` and `size="unstyled"` set no `title`: wrap them in the tooltip.
- `size="unstyled"` draws no keyboard focus indicator and no current-page look of its own. The caller must supply both in `className` (WCAG 2.4.7), for example with `focus-visible:` and `aria-[current=page]:` classes.
- Collapsed without an icon, the box is empty apart from a badge dot.
- `onClick` receives no event, so it cannot call `preventDefault`. An element passed through `render` can.
- It does not render a list or a landmark; the caller provides the `nav`.

## Changelog

- 1.5.0 (2026-12-28)
