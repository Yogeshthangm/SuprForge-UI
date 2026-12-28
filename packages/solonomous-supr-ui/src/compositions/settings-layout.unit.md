## What

A settings page frame: a category rail, a "Search settings" box and the content, plus `SettingsSection` (a titled group) and `SettingRow` (a label, help and the control).

## Capabilities

- Controlled category and search; keyword matching; inline and stacked rows; an optional icon and description per category.
- Rail group headings from a category's `group` (from 1.1.0).
- A count or marker beside a rail entry from a category's `badge` (from 1.1.0).

## Use it when / do not use it when

- Use it for a settings or preferences area with several categories of rows.
- Do not use it for a single short form (use `ui-composition:form-field`) or for site-wide search.

## Limitations

- `SettingsSection` should be a direct child of the layout (or inside fragments), and `SettingRow` a direct child of its section, because the layout reads their props to count matches. When no section is found that way (all wrapped), the layout renders the children unfiltered and shows no empty state or count; a section whose rows are all wrapped stays visible and its rows filter themselves.
- `label`, `help` and `keywords` must be strings to be searched.
- A category's `description` is stored but not shown by the rail.
- No URL sync; the caller owns the state.
- A group is matched by its `group` text with the surrounding spaces trimmed (case still counts); a category's place in the rail follows its group's first appearance, so categories of one group given apart are drawn together.
- The rail entries are buttons: a category is not a link, so the caller turns a choice into a URL change itself.

## Changelog

- 1.1.0 (2026-12-09)
