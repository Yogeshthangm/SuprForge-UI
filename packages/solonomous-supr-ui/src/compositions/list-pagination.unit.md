## What

Page controls for a list that the server pages: the range ("21–40 of 132"), Previous, "Page 2 of 7" and Next, with an optional page-size select.

## Capabilities

- `page`, `pageSize`, `total`, `onPage` and `className`.
- `pageSizeOptions` with `onPageSizeChange` adds the page-size select. Both are needed.
- `labels` replaces any default English string, including the range and page text.
- Range numbers are grouped the Indian way (`en-IN`).

## Use it when / do not use it when

- Use it when the server returns one page of rows and a total.
- Do not use it for rows already in the browser. The pack DataTable pages those itself.

## Limitations

- Previous and Next only: no first, last or page-number jump.
- The grouping is fixed to `en-IN`. `labels.range` receives numbers already grouped, as text.
- An out-of-range `page` is clamped for display only. `onPage` is not called, so the caller's rows can belong to another page.
- `onPageSizeChange` does not reset the page; the caller does.
- `pageSize` must be greater than zero; it is not checked.
- When it is hidden the total is not shown either.
- Used by the SuprWorks HRMS app only (commit 6162aeb).

## Changelog

- 1.0.1 (2026-12-08)
