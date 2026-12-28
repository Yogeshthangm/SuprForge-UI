## What

A search box with grouped suggestions, on Base UI Autocomplete. Each suggestion has a label, an optional description and an optional link.

## Capabilities

- Grouped suggestions, keyboard selection, links, loading and empty states.

## Use it when / do not use it when

- Use it for a search that suggests. Do not use it to pick a value for a form (use `ui-component:combobox`).

## Limitations

- Filtering is client side over the given groups; for a server search, change `groups` as `onValueChange` fires and set `loading`.
- The text is not trimmed in the box (the live filter trims the query); the caller trims on submit.

## Changelog

- 1.1.0 (2026-12-28)
