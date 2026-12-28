## What

Single-choice dropdown field on Base UI Select: a trigger that shows the chosen label, and a popup list with a check on the selected option. It also has a compact list-filter look.

## Capabilities

- Controlled or uncontrolled; form `name`, `required` and `disabled`.
- Field and filter variants; four fixed sizes; `fit`.
- Agent-prefilled and invalid states.
- A named `listbox` (from 1.1.0).
- Grouped, described, disabled, archived and indented options; a footer and actions; a controlled popup and a busy state (from 1.1.0).
- Action rows inside the list (`listActions`): options the arrow keys reach that run an action and never become the value (from 2.0.0, owner 2026-12-11).
- Actions beside the trigger that can be pressed while the list is open (from 1.1.0).
- A list that is not modal by default, and `modal` to opt into Base UI's modal list (from 2.0.0).
- A closing list hidden from roles, pointer and focus, with focus on the trigger (from 1.1.0).

## Use it when / do not use it when

- Use it for one choice from a short list of known options, and for list filters with `variant="filter" fit`.
- Use `SelectField` inside a `useSuprForm` form; it adds the error text, the required marker and a "none" choice, and draws `ui-component:dropdown` (from form-field 1.1.0).
- Use `Combobox` when the user must search or pick several, and `ui-component:radio-group` when every option should be visible.

## Limitations

- Options have no icons. Groups, descriptions, disabled and archived options are covered by the tests of `ui-component:dropdown` (groups and archived options in `dropdown-options-and-engine.test.tsx`), not by `select.test.tsx`.
- Single value only, no search, and no built-in way to clear the value.
- It draws no hint, error text or required marker; `invalid` and `required` only set attributes and the border.
- `aria-label` is ignored when `label` is given. With neither, the trigger and the `listbox` have no accessible name.
- The `listbox` name is tested through `ui-component:dropdown` (`dropdown-page-exposed.test.tsx`), not by
  `select.test.tsx`.
- The open list is not modal unless `modal` is given (from 2.0.0): the page scrolls (the list follows the trigger),
  and a press or tap outside closes the list and also reaches the element under it, as on the kit `Combobox`. With
  `modal` it is Base UI's modal list: the page does not scroll, a press outside only closes the list, and its focus
  guards keep `aria-hidden` (axe passes them behind the backdrop). Tested in `select-modal-default.test.tsx` and, with
  and without actions beside the trigger, through `ui-component:dropdown` (`dropdown-actions-open-list.test.tsx`);
  jsdom has no layout, so the tests check for Base UI's backdrop.
- Taking `aria-hidden` off the focus guards, and passing a Tab on from the guard of a closing list, rest on Base UI
  1.9's guards (KNOWN-ISSUES.md BU-2): re-test on each Base UI upgrade. The Tab during the close is tested through
  `ui-component:dropdown` (`dropdown-tab-while-closing.test.tsx`), and the pass-on from the guard after the closing
  popup, also its modal scope with the trigger last in a kit Dialog (review R34-L1), in
  `dropdown-closing-list-hidden.test.tsx` (review R6-L1), with the close animation held open, as jsdom has none.
- Hiding the closing popup rests on Base UI 1.9's popup `render` and its `open` state (KNOWN-ISSUES.md BU-3): re-test
  on each Base UI upgrade. Tested through `ui-component:dropdown` (`dropdown-closing-list-hidden.test.tsx`), with the
  close animation held open.
- Focus passed on from a guard of the closing list follows document order, so a positive `tabindex` after the trigger
  is not honoured (review R34-L2; since ruling M-48 a Tab in the close window starts from the trigger and follows the
  browser's order, so this concerns only focus that still reaches a guard): an element with `tabindex="1"` after the trigger takes the focus, where a Tab from the trigger would follow
  the browser's tab order. The kit Drawer sets `aria-modal` from its 1.0.1 (row M-39/4-3), so inside a Drawer the
  search is kept to the Drawer as inside a kit Dialog; the modal scope is tested with the kit Dialog only.
- The source comment on `controlSize` says sm is 36 px; the class is `h-8`, 32 px at the default density.
- The option list is not windowed, so a long list renders every option.

## Changelog

- 2.1.0 (2026-12-28)
