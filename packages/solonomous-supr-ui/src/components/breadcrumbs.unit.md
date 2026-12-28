## What

Breadcrumbs: nav landmark with an ordered list of links to the pages above; the last item is the current page.

## Capabilities

- Client navigation through `linkComponent` or a per-item `render`, for example `next/link`.
- The list wraps on narrow screens.

## Use it when / do not use it when

- Use it to show where a page sits in a hierarchy, normally through `PageHeader` or `AppShell`.
- Do not use it for steps of a task. Use `ui-composition:wizard-steps`.

## Limitations

- `suprworks`, `webally` and `aio2` in the source are SuprForge theme and design-source names, not client names (CR-11).
- Labels are strings; there are no icons in the trail.
- A long trail is not shortened: it wraps.
- The landmark name "Breadcrumb" is fixed.
- The last item is never a link, even with an `href`.
- `breadcrumbs.test.tsx` covers the landmark, list, current page, `linkComponent`, an item's own `render` and axe.

## Changelog

- 1.0.0 (2026-12-02)
