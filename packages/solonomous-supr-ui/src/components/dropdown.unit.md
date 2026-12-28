## What

The product's one choice field. `Dropdown` renders with the kit `Select` (a plain list) or the kit `Combobox` (a search
box, chips for several values) and joins them under one contract: fixed `options`, a managed `list` or master data
(`entity`), single or multiple ids, an "Add New <singular>" action hosted in a kit `Dialog`, loading, empty and failed
states, and hierarchical (category) options. `DropdownField` (in `compositions/form-field.tsx`) binds it to a TanStack
form field. `resolveDropdownEngine` (in `dropdown-engine.ts`) is the pure rule that picks the primitive.

## Capabilities

- Fixed options, managed lists and master data through one resolver seam (from 1.0.0)
- Single (`string | null`) and multiple (`string[]`, chips with "Remove <label>") values (from 1.0.0)
- Engine chosen once from the configuration and the first load, with an explicit `engine` override (from 1.0.0); fixed
  options settle once there are any, and the engine never switches while the field is open or focused (from 1.1.0)
- "Add New <singular>" and "Manage <plural>…" with the add box in a kit Dialog (from 1.0.0); as action rows inside the
  open list on both engines, reached by the arrow keys, never filtered out, with the typed text passed to the add box
  (from 2.0.0; beside the field and reached by Tab from 1.0.1 to 1.3.2)
- Use-site restriction of adding (`create={false}`, `context="filter"`) that can never grant it (from 1.0.0)
- Loading, empty and failed states with Retry; "Load more" for paged sources; a busy check of the value (from 1.0.0);
  on the search box Retry beside the field and paging by the keyboard highlight (from 1.0.1); Retry and Load more stay
  busy while their load runs, focus moves to the field when one goes away or after Clear, and keyboard paging passes
  the 100 options rendered at once (from 1.1.0); "None found yet. Load more to look further." while pages are left and none shows
  (from 1.2.1)
- The caller's words for the empty row: `emptyText` for "No options" and `noMatchesText` for "No matches" (from 2.1.0)
- `clearable`, `placeholder`, `disabled`, `required`, `error`, `name`, `label` or `aria-label` (from 1.0.0); `invalid`
  without an error line (from 1.3.0)
- The page stays exposed while the list is open, and the open list is named by the field, on both engines (from 1.3.1)
- Clear beside the field can be pressed while the list is open, on both engines (from 1.3.1; Add New and Manage too
  until 2.0.0 put them in the list)
- The plain list is not modal, as the search box, also with nothing beside the field (from 1.3.2)
- A closing list offers no option and leaves focus on the field, on both engines (from 1.3.1)
- Chosen ids nothing names are kept with a stand-in ("Loading…", `selectedLabels`, "Unknown value"), never dropped
  (from 1.1.0)
- `loading` for fixed options fed from a query: "Loading…" for a held value and the loading state of the list (from
  1.2.0)
- The list-filter look (`variant="filter"`) and the content width (`fit`) on either engine (from 1.1.0)
- Hierarchical options: indent by depth, full path as title and description, search by path segment; `presentation`
  `"tree"` reserved and drawn as the list (from 1.0.0)
- Archived options shown on old records only; groups and descriptions passed to the primitives (from 1.0.0)
- `DropdownField` bound to TanStack Form with Zod errors (from 1.0.0); the form kit's `SelectField` drawn with the
  Dropdown (from 1.1.0)

## Use it when / do not use it when

- Use it for every choice field of product UI: a short fixed list, a managed list, or a master record.
- Use `DropdownField` inside a `useSuprForm` form, through `form.AppField`.
- Use `context="filter"` for a list filter or report filter: it never offers adding and is always clearable.
- Do not use it for a menu of actions (`ui-component:dropdown-menu`), a global search (`search-autocomplete`) or a date
  or time (the pickers).
- Do not import `Select` or `Combobox` directly in application code once the lint rule of piece P-6 lands; they are the
  primitives this component composes.

## Limitations

- The kit ships no resolver: `list` and `entity` need the application's connector (`useSelectableSource`) through a
  `DropdownResolverProvider`.
- `presentation="tree"` renders exactly as the list; the tree picker is deferred (amendment section 6.1).
- The label shows no required mark; `required` only sets `aria-required` (and the native `required` of the primitive).
- Groups are not combined with hierarchical options.
- The kit cannot name a chosen id that neither the options, the source's `selected` nor `selectedLabels` hold: it shows
  "Unknown value" (on the plain list also as a row of the open list, as the primitive needs the item to show it).
  The id is kept until the person removes it or the source confirms it invalid (`clearInvalid`).
- A source that pages renders every loaded page on the search box (`maxResults` does not bound it), so the Combobox's
  WP17-F1 growth follows the pages the person loads.
- Focus moves to the field when a pressed Retry or Load more goes away only while that button still had focus; a
  pointer press that did not focus the button (Safari) moves nothing.
- Keeping the page exposed rests on the kit `Combobox` taking Base UI's `aria-hidden` away again (KNOWN-ISSUES.md BU-1):
  an `aria-hidden="true"` that the application itself sets, while the list is open, on an element Base UI would hide
  is taken away too. The other limits of that workaround (a modal over a list that stays open) are the `Combobox`'s;
  the Dropdown closes its list before it opens a dialog. Re-test on each Base UI upgrade.
- On the search box "Load more" in the popup is for a pointer; the keyboard pages by the highlight. Add New and Manage
  are seen only once the list is open (from 2.0.0); a person who does not open the list does not see that adding is
  offered.
- The plain list is not modal, with or without Clear beside the field (from 1.3.2, `Select` 2.0.0,
  row M-39/4-2; in 1.3.1 only beside them): the page scrolls (the list follows the field), and a press or
  tap outside closes the list and also reaches the element under it, as on the search box; the kit `Select` takes
  `aria-hidden` off Base UI's focus guards of that list (KNOWN-ISSUES.md BU-2). A press outside that lands on another
  control therefore also acts on it.
- The search box inherits the Combobox's known upstream issue WP17-F1 (KNOWN-ISSUES.md).
- "Loading…", "Unknown value", "No options", "No matches", "None found yet. Load more to look further.", "Retry", "Load more" and
  "Clear <label>" are fixed English. Only "No options" and "No matches" can be replaced (`emptyText`, `noMatchesText`,
  from 2.1.0), and the Combobox's own "No matches" (typing hides every loaded option of a search box that filters in the
  browser) cannot.
- Tests run in jsdom (`__tests__/dropdown.test.tsx`, `__tests__/dropdown-engine.test.ts`,
  `__tests__/dropdown-keyboard.test.tsx`, `__tests__/dropdown-held-values.test.tsx`, `__tests__/dropdown-focus.test.tsx`,
  `__tests__/dropdown-options-and-engine.test.tsx`, `__tests__/dropdown-fixed-loading.test.tsx`, `__tests__/dropdown-paging-empty.test.tsx`, `__tests__/dropdown-empty-text.test.tsx`, `__tests__/dropdown-invalid.test.tsx`, `__tests__/dropdown-page-exposed.test.tsx`, `__tests__/dropdown-actions-open-list.test.tsx`, `__tests__/dropdown-tab-while-closing.test.tsx`, `__tests__/dropdown-closing-list-hidden.test.tsx`, `__tests__/dropdown-actions-in-list.test.tsx`, `__tests__/list-actions.test.tsx`, `__tests__/list-actions-typeahead.test.tsx`, with axe; jsdom's axe cannot judge
  `aria-hidden-focus`, which `dropdown-page-exposed.test.tsx` checks itself); the phone, keyboard and screen-reader browser runs are
  piece P-8.

## Changelog

- 2.1.0 (2026-12-16)
