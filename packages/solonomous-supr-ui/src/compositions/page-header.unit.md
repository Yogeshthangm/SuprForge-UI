## What

The title block at the top of a page: breadcrumbs, the page's `h1` with an optional status beside it, a description, and actions.

## Capabilities

- `title`, `description`, `breadcrumbs`, `actions`, `status` and `className`.
- A `gap-*` class in `className` replaces the gap between the breadcrumbs and the title row.

## Use it when / do not use it when

- Use it once per page, first inside the page content.
- Do not use it for a heading inside a page: it always renders an `h1`.
- The console has its own title block, `pattern:page-header`. Product apps use this one.

## Limitations

- The heading level is fixed, and two on one page give two `h1` elements.
- The description is a `p`, so it must be phrasing content, and its width is capped at 65ch unless the theme says otherwise.
- Breadcrumb links are plain `<a>` elements unless each item passes its own `render` element; there is no prop for one link component.
- Used by the SuprWorks HRMS app and by the Team Directory acceptance fixture (commit 6162aeb).

## Changelog

- 1.1.0 (2026-12-05)
