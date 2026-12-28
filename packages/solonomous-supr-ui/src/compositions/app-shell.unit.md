## What

The product frame: a skip link, a collapsible sidebar with the navigation, a sticky header for breadcrumbs and actions, and the `main` element that holds the page. Below the `md` breakpoint the sidebar is replaced by a sheet behind a menu button.

## Capabilities

- Navigation entries with an icon, a badge, a link or a button action.
- `breadcrumbs`, `actions` (header end), `brand`, `navigationLabel` (default "Main"), `defaultCollapsed`, `className`.
- Sidebar collapse and expand with `aria-expanded` on the toggle.
- The phone sheet is titled by `brand`.

## Use it when / do not use it when

- Use it for a product with one flat list of destinations in a single sidebar.
- Put `ui-composition:page-header` (the page's `h1`) first in `children`; the shell renders no heading.
- Do not use it for an icon rail beside a section panel, or for a resizable panel. Use `ui-composition:dual-sidebar`.
- Do not render two in one document: the `main-content` id is fixed.

## Limitations

- No app in this repository imports it (commit 6162aeb). The SuprWorks HRMS app and the dashboard reference build their frames on `ui-composition:dual-sidebar`.
- The collapsed state is internal: it cannot be controlled, observed or saved.
- Navigation is one flat list: no groups, section titles or nested entries.
- Entries with `href` render a plain `<a>`. `AppShellNavItem` has no `render` or link component, so client-side router links are not possible. Breadcrumb items may carry their own `render` element.
- "Skip to main content", "Collapse sidebar", "Expand sidebar" and "Open navigation" are fixed English strings.
- The brand is in the phone header only when there are no breadcrumbs. `brand` is also the sheet's title, so a logo without text leaves the sheet without a text name.
- The sidebar `aside` has no accessible name of its own.
- Collapsed, a badge is a dot that is hidden from assistive technology.

## Changelog

- 1.0.0 (2026-12-02)
