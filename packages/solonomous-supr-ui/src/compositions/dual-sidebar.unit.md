## What

A two-column sidebar: a 72 px icon rail beside a section panel whose width can be dragged. The family is `DualSidebar`, `SidebarRail`, `SidebarRailItem`, `SidebarPanel`, `SidebarPanelTitle`, `SidebarPanelLink`, `SidebarPanelResizer`, `SidebarUpgradeCard` and the width helpers.

## Capabilities

- Keyboard resizing: ArrowLeft and ArrowRight by `step` (16 px by default), Home and End to the bounds.
- `docked` and `sheet` variants. The sheet panel ignores `width` and renders no resizer.
- `SIDEBAR_PANEL_WIDTH` (min 280, max 560, default 380) and `clampSidebarPanelWidth`.
- `SidebarUpgradeCard` with a title, a description, one action (button, link or rendered element), `align`, `bordered` and `size`.
- Visible text comes from props. The two landmark names have English defaults ("Sidebar", "Main") that props replace.

## Use it when / do not use it when

- Use it for a shell with top-level sections in a rail and the pages of one section beside it.
- Use the `sheet` variants inside a `ui-component:sheet` on narrow screens.
- Do not use it for one flat list of destinations. Use `ui-composition:app-shell`.

## Limitations

- The app owns responsive visibility and saving the width. Inside a `DualSidebar` only the most recently opened `SidebarPanel` is open; the others are hidden and stay mounted.
- The app wires the toggle: `aria-expanded` and `aria-controls` on the rail item, and an `id` on the panel.
- `SidebarPanel` does not clamp `width`, and the resizer's `min` and `max` are the caller's.
- The resizer assumes a panel on the left: moving the pointer right, or ArrowRight, always widens it.
- The rail width (72 px) is fixed. `SidebarPanelTitle` is always an `h2`.
- Used by the SuprWorks HRMS app and by the dashboard reference app (commit 6162aeb). Only the reference app uses `SidebarUpgradeCard`.

## Changelog

- 1.0.0 (2026-12-02)
