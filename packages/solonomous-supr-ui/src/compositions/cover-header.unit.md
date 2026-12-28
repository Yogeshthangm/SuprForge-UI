## What

The head of a detail page: a cover image band, an overlapping avatar, the page title, a muted line, badges and actions.

## Capabilities

- `cover`, `avatar`, `title`, `titleSoft`, `meta`, `badges`, `actions`, `headingLevel`, `className`.

## Use it when / do not use it when

- Use it at the top of a detail page for a venue, club or person.
- Use `PageHeader` for a page with no cover.

## Limitations

- By default it holds the page `h1`: use it once per page; next to a `PageHeader` pass `headingLevel={2}`.
- The cover is cropped to a fixed height (`h-32`, `sm:h-40`).
- It has no back link slot.

## Changelog

- 1.0.0 (2026-12-05)
