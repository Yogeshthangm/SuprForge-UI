## What

Searchable select (single) or multi-select with chips (multiple), on Base UI Combobox.

## Capabilities

- Single value (or `null`) and multiple values.
- A named `listbox`, and the page kept exposed to assistive technology while the list is open (from 1.1.0).
- A closing list hidden from roles, pointer and focus (from 1.1.0).
- `placeholder`, `disabled` and `maxResults`.
- Grouped, described, disabled, archived and indented options with search keywords; server filtering, status rows, Retry and Load more; labels for chosen values outside the options; invalid, required, name and busy; a controlled popup, a footer and actions; the filter look and the content width; unbounded paging lists (from 1.1.0); action rows inside the list (`listActions`, from 1.1.0, owner 2026-12-11).

## Use it when / do not use it when

- Use it when the list is long enough to search in, or when several values are picked.
- Use `ui-component:select` for short lists: `KNOWN-ISSUES.md` says fewer than about 15 options.
- Do not mount it on a screen that stays open for hours (WP17-F1 below).

## Limitations

- Known issue WP17-F1 (upstream, Base UI 1.9.0): each open and close retains DOM nodes and listeners per rendered option.
- A button in the popup (`footer`, Retry, Load more) cannot be reached by Tab: focus stays in the input, and Tab leaves the widget and closes the popup (the APG combobox pattern; Base UI renders no focus guards for an input outside the popup). Put what a keyboard user needs beside the field or in `listActions`, whose rows are options the arrow keys reach (as `ui-component:dropdown` does from 2.0.0); Load more is also reached by the keyboard highlight. Measured by the P-0 spike (`dropdown-create-action-search.spike.test.tsx`).
- A value that is in neither `options` nor `selectedOptions` is dropped from the selection, and in multiple mode also from the next change. `ui-component:dropdown` passes a stand-in for every such value, so it never drops one.
- A paging list renders every loaded page, so WP17-F1's growth follows the pages loaded.
- No hint or error text of its own (`invalid` only sets the attribute and border), and no bound field in `ui-composition:form`; `DropdownField` binds `ui-component:dropdown` instead.
- Options have no icon. Creating new options is not part of the combobox: `ui-component:dropdown` adds it in a dialog. The 1.1.0 additions are covered by the tests of `ui-component:dropdown` (groups, the filter look and paging past 100 in `dropdown-options-and-engine.test.tsx`), not by `combobox.test.tsx`.
- The chip remove button is 16 px by default, set by the chip height token.
- Keeping the page exposed takes away an `aria-hidden="true"` set while the list is open on an element Base UI would
  hide, also one the application sets itself then. When a modal opened over the open list closes while the list stays
  open, what Base UI hid for the list stays hidden until the list closes. It rests on Base UI 1.9's marking (KNOWN-ISSUES.md BU-1, with the upstream
  fix to propose and the trade-off: Base UI hides the page so that touch screen readers stay in the list): re-test on
  each Base UI upgrade. Tested in `combobox-page-exposed.test.tsx` (the uncontrolled path, a modal over the open list,
  a search box in a Dialog opened from a Dialog) and through `ui-component:dropdown` (`dropdown-page-exposed.test.tsx`, also beside `ListPagination`).
- Hiding the closing popup rests on Base UI 1.9's popup `render` and its `open` state (KNOWN-ISSUES.md BU-3): re-test
  on each Base UI upgrade. Tested through `ui-component:dropdown` (`dropdown-closing-list-hidden.test.tsx`, the search
  box), with the close animation held open.
- Typing over a held single value rests on Base UI 1.9 syncing the input to the chosen label only when the value it is
  given changes by reference (the held option keeps its identity, D-40): re-test on each Base UI upgrade. Tested in
  `dropdown-held-typing.test.tsx`.
- An emptied single box stays empty for the search when the caller answers the emptying with another value (a none
  choice; D-40 follow-up): until the edit ends (a pick, the list closing, the box left) Base UI holds the `null` it set,
  so meanwhile that value shows no check mark in the open list and the box has no title. It rests on Base UI 1.9
  setting `null` when a single box outside the popup is emptied and syncing the input to the label of a changed value:
  re-test on each Base UI upgrade. Tested in `dropdown-cleared-held-typing.test.tsx`.
- "No matches", "None found yet. Load more to look further.", "Show options" and the status text are fixed English.
- The tests run in jsdom and include a 10,000 option measurement; `combobox.test.tsx` runs axe on the closed single and multiple comboboxes.

## Changelog

- 1.1.1 (2026-12-17)
