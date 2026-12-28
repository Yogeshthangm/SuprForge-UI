"use client"

/**
 * CONTRACT STUB (piece P-S). Piece P-1 fills `Dropdown` and `DropdownResolverProvider`; every type here is the
 * contract and is final. A builder never edits this header or a type; anything left open goes to OPEN-QUESTIONS.md.
 * Plan: apps/solonomous-suprworks/blueprints/2026-12-09/overnight/suprworks-dropdowns-lists-categories-settings/
 * (dropdowns-plan.md, lists-and-categories-foundation-amendment.md).
 * Implements DS-2, DS-3, DS-4, DS-5, DS-20 to DS-26, DS-46 (the props type of `DropdownField`), DS-81, DS-86, DS-118.
 * Tests: __tests__/dropdown.test.tsx (DD-1 to DD-5, DD-9 to DD-11, DD-27, HC-10), __tests__/dropdown-engine.test.ts.
 *
 * WHAT IT IS
 * The one choice field of the kit (DS-2). It renders with the kit's existing `Select` (plain list) or `Combobox`
 * (search box, chips), never a raw HTML control (DS-86) and never a rebuilt list. `resolveDropdownEngine`
 * (dropdown-engine.ts) picks the primitive once, when the first load has ended; the answer is kept in a ref for the
 * life of the mounted field and never changes while the popup is open, after the options change, or after a create
 * (DS-4, DS-23). Until the first load has ended there is no engine: the field shows one disabled trigger with
 * `aria-busy="true"`.
 *
 * INPUTS (DS-3)
 * - Exactly one source: `options` (fixed, given by the caller), `list` (a managed list) or `entity` (master data).
 *   `list` and `entity` names are opaque strings to the kit (DS-7). They are resolved by the `DropdownResolver` of the
 *   nearest `DropdownResolverProvider`: `resolver.useSource(request, live)` is called as a hook on every render. With
 *   no provider, the render throws `Dropdown: no resolver for list "<name>"` or
 *   `Dropdown: no resolver for entity "<name>"` (DS-20).
 * - Value (DS-22): single `string | null` (`null` = nothing chosen); with `multiple`, `string[]`. Values are ids (the
 *   option's `value`). The kit Select's `""` is never used.
 * - `search`, `engine`: see dropdown-engine.ts. `search="server"` sends the typed text to the source
 *   (`live.search`) and the kit does not filter; `true` filters the loaded options in the browser.
 * - `filter`: passed to the source untouched (`request.filter`); its type comes from `DropdownSources` (DS-21).
 * - `clearable`: a kit button whose accessible name starts with "Clear" sets the value to `null` (single) or `[]`.
 * - `placeholder`, `disabled`, `required` (`aria-required="true"` on the `combobox` element), `error` (the message
 *   is shown in a `role="alert"` element and the `combobox` element gets `aria-invalid="true"`), `name`, `label`,
 *   `aria-label`, `className`.
 * - `presentation` (DS-81): `"list"` (default) or `"tree"`. `"tree"` is reserved for the tree picker and renders
 *   exactly as `"list"` in this phase.
 * - `create={false}` and `context` (DS-118): the use site may only restrict adding. `create` accepts the literal
 *   `false` only. `context="filter"` means the same as `create={false}` and also makes the field clearable and never
 *   required. Offered = the resolved source carries `create` AND the use site did not restrict it; the same rule hides
 *   `manage`. A value forced past the type (`create={true as never}`) grants nothing.
 *
 * OUTPUT
 * - Roles (DD-10): the trigger (plain list) or the text input (search box) has `role="combobox"` and is named by
 *   `label` or `aria-label`; the open popup holds one `listbox` whose rows are `option`s. Keyboard as the two
 *   primitives give it: Enter or ArrowDown opens, arrows move, Enter picks, Escape closes without a change.
 * - `onValueChange(next)` with the id, the id array, or `null`.
 * - Multiple: one chip per chosen id showing the option's label, each with a button named "Remove <label>".
 * - States (DD-9). First load: the disabled `aria-busy` trigger, the only `aria-busy` element. A later load shows a
 *   `role="status"` row with text in the open popup and the field stays enabled; an empty source shows a
 *   `role="status"` row with another text and no `option`. A failed load shows `state.errorMessage` and a kit
 *   `Button` named "Retry" that calls `state.retry()`; both go away when a load succeeds. When the first load fails
 *   no popup can open yet, so the message and Retry stand with the trigger.
 * - Create (DS-5, DS-25; DS-24's place beside the trigger was reversed by the owner on 2026-12-11, "I am seeing the
 *   add new client outside of the dropdown i want you to add inside the dropdown"; the master's ruling amends this
 *   header and dropdown-engine.ts to the in-list place): when offered, an action row named `create.label` ("Add New
 *   <singular>") at the end of the open `listbox`, below a separator, sticky at its bottom, on the plain list as well
 *   as on the search box (the primitives' `listActions`). It is an `option` reached with the arrow keys. Only a
 *   press runs it (Base UI's `item-press`): Enter or Space on the highlighted row, or a click (in the search box
 *   Space types a space, so there it is Enter or a click). Typeahead (on the closed or
 *   the open plain list) never matches it and browser autofill never runs it; it never becomes the value. Typing in
 *   the search box never filters it out (with no match the list shows its empty text and the row). Nothing stands
 *   beside or under the trigger. Choosing it opens a
 *   kit `Dialog` titled `create.label` whose body is `create.render({ typed, done, cancel })`. `typed` is the search
 *   text at that moment ("" on the plain list). `done(option)` selects the option (adds it with `multiple`), reports
 *   it through `onValueChange` and closes the dialog; `cancel()` closes it with no change. The engine does not
 *   change. The kit never submits or resets the form around the field. When `manage` is offered, a second action row
 *   named `manage.label`, after Add New, run the same ways only, closes the list and calls `manage.onOpen()`.
 * - Hierarchy (DS-81): when any option has a `depth`, the options keep the order given and every `option` element
 *   sets the inline custom property `--sf-dropdown-depth` to `min(depth, 6)` (0 without a depth); the row's
 *   `padding-inline-start` is `calc(var(--sf-dropdown-indent, 16px) * var(--sf-dropdown-depth))`. An option with a
 *   non-empty `path` has the full path, its `path` labels then its own label joined with " / "
 *   ("Electronics / Computers / Laptops"): the trigger and each chip show the option's own label and carry the full
 *   path as `title` and as accessible description; search matches the label or any `path` segment; a matching
 *   `option` shows its path ("Electronics / Mobiles") as its description line, so two "Accessories" can be told
 *   apart. A parent is selectable like any option.
 * - Archived (DS-26, DS-36): an option with `archived` is shown with an "Archived" badge and is offered only while it
 *   is the current value.
 *
 * ERROR CODES: none. The two thrown messages above are programmer errors (a missing provider).
 */
import { Plus, X } from "lucide-react"
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FocusEvent as ReactFocusEvent,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from "react"

import { cn } from "../lib/cn"
import { Button, IconButton } from "./button"
import { Combobox, type ComboboxOption, type ComboboxStatus } from "./combobox"
import { Dialog } from "./dialog"
import {
  resolveDropdownEngine,
  type DropdownEngine,
  type DropdownSearch,
} from "./dropdown-engine"
import { SelectView, type ListAction, type SelectOption } from "./select"

export {
  DROPDOWN_AUTO_SEARCH_FROM,
  resolveDropdownEngine,
  type DropdownEngine,
  type DropdownEngineInput,
  type DropdownSearch,
} from "./dropdown-engine"

/** One selectable row. `value` is the id (`LKP-n`, an entity id, or a fixed option's value). */
export interface DropdownOption {
  value: string
  label: string
  /** Options with the same `group` are listed under that group label (DS-3, DS-26). */
  group?: string
  /** A second line under the label (DS-26). */
  description?: string
  /** Shown, not selectable (DS-26). */
  disabled?: boolean
  /** Shown with an "Archived" badge; offered only while it is the current value (DS-26, DS-36). */
  archived?: boolean
  /** Hierarchy data (DS-53, DS-81): the parent's id; `null` for a root. */
  parentId?: string | null
  /** Hierarchy data: 0 for a root. Any option with a `depth` turns the indented list on. */
  depth?: number
  /** Hierarchy data: the ancestors' labels, root first, without the option's own label. */
  path?: readonly string[]
}

/** How a hierarchical source is shown (DS-81). `"tree"` is reserved and renders as `"list"` in this phase. */
export type DropdownPresentation = "list" | "tree"

/** Where the field stands (DS-118). `"filter"`: never offers adding or managing, is clearable and never required. */
export type DropdownContext = "form" | "filter"

/**
 * The typed source names (DS-21). The application adds its names by declaration merging; the kit never lists one:
 *
 *   declare module "@solonomous/solonomous-supr-ui/components/dropdown" {
 *     interface DropdownListSources { title: undefined; "commerce.product-categories": { parentId?: string | null } }
 *     interface DropdownEntitySources { department: { activeOnly?: boolean } }
 *   }
 *
 * A key is the name (a list kind, a provider name); its value is that source's `filter` type. Once a name is declared,
 * `list="titel"` is a compile error. While nothing is declared, any string is accepted (the kit's own tests). The two
 * members of `DropdownSources` are interfaces of their own because TypeScript refuses to merge a second declaration
 * of one property with another type.
 */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type -- filled by the application through declaration merging (DS-21)
export interface DropdownListSources {}
// eslint-disable-next-line @typescript-eslint/no-empty-object-type -- filled by the application through declaration merging (DS-21)
export interface DropdownEntitySources {}
export interface DropdownSources {
  lists: DropdownListSources
  entities: DropdownEntitySources
}

export type DropdownListName = keyof DropdownSources["lists"] extends never
  ? string
  : Extract<keyof DropdownSources["lists"], string>
export type DropdownEntityName = keyof DropdownSources["entities"] extends never
  ? string
  : Extract<keyof DropdownSources["entities"], string>
export type DropdownListFilter<K extends string> =
  K extends keyof DropdownSources["lists"]
    ? DropdownSources["lists"][K]
    : unknown
export type DropdownEntityFilter<K extends string> =
  K extends keyof DropdownSources["entities"]
    ? DropdownSources["entities"][K]
    : unknown

/** What the kit hands to `create.render` (DS-25). */
export interface DropdownCreateContext {
  /** The search text at the moment the person chose the create action; "" on the plain list. */
  typed: string
  /** The option was created: the kit selects it (adds it with `multiple`) and closes the dialog. */
  done(option: DropdownOption): void
  /** Close the dialog; the value does not change. */
  cancel(): void
}

/** The create action of a resolved source (DS-25). The kit hosts the dialog; the resolver's side fills it. */
export interface DropdownCreateAction {
  /** The whole visible name of the action, "Add New <singular>" (DS-24); also the dialog's title (DS-6). */
  label: string
  /** The body of the dialog: the list add box or an entity's Quick Create form (core and domain components). */
  render(ctx: DropdownCreateContext): ReactNode
}

/** The manage action of a resolved source (DS-24, DS-25). */
export interface DropdownManageAction {
  /** The whole visible name of the action, "Manage <plural>…". */
  label: string
  onOpen(): void
}

/** What the field asks for: fixed for the life of the mounted field, except `filter`. */
export interface DropdownSourceRequest {
  kind: "list" | "entity"
  /** The `list` or `entity` prop, opaque to the kit. */
  name: string
  /** The `filter` prop, untouched; `undefined` when none. A new filter is a new question (DS-117). */
  filter: unknown
  multiple: boolean
  /** The `search` prop, `"auto"` when left out. */
  search: DropdownSearch
  /** The `context` prop, `"form"` when left out. */
  context: DropdownContext
  /** The use-site restriction (DS-118), passed through: `false` when the use site wrote `create={false}`. */
  create?: false
}

/** What changes while the person uses the field. */
export interface DropdownSourceLive {
  /** The typed search text ("" on the plain list and while nothing is typed). Not debounced: the source debounces. */
  search: string
  /** The chosen ids (single: none or one), so the source can resolve the ones outside its loaded pages (DS-8). */
  value: readonly string[]
  /** True while the popup is open. */
  open: boolean
  /**
   * The source has confirmed these chosen ids invalid under the current filter (DS-126): the kit removes exactly
   * these from the value and reports through `onValueChange` (`null` for a single field). The source never calls it
   * for an id that is only missing from a page, a search result or a list still loading.
   */
  clearInvalid(ids: readonly string[]): void
}

/** What a resolved source answers on every render (DS-29: the connector's `useSelectableSource` returns this). */
export interface DropdownSourceState {
  /** `"loading"`: a load is running (the first one, or a search or a page after it). `"error"`: the last one failed. */
  status: "loading" | "ready" | "error"
  /** The loaded options, in the order to show them (a hierarchical source: depth-first). */
  options: readonly DropdownOption[]
  /** The options of the chosen ids, also those outside `options` and archived ones (DS-8, DS-36). */
  selected: readonly DropdownOption[]
  /** True when the source pages or searches on the server: `search="auto"` then gives the search box (DS-23). */
  paged: boolean
  /** More pages exist: the popup shows "Load more". */
  hasMore: boolean
  loadMore(): void
  /** Repeat the failed load. */
  retry(): void
  /** Shown beside Retry when `status` is `"error"`. */
  errorMessage?: string
  /** A check of the current value is pending (DS-126): the field shows `aria-busy="true"` and keeps its value. */
  busy?: boolean
  /** Present only when this person may add here (rights and the list's switch, DS-36); the kit then applies DS-118. */
  create?: DropdownCreateAction
  /** Present only when this person may manage the source. */
  manage?: DropdownManageAction
}

/** The kit-defined seam to the data layer (DS-20). The application's connector implements it; the kit ships none. */
export interface DropdownResolver {
  /** A React hook: called on every render of a `list` or `entity` field, never conditionally. */
  useSource(
    request: DropdownSourceRequest,
    live: DropdownSourceLive
  ): DropdownSourceState
}

export interface DropdownResolverProviderProps {
  resolver: DropdownResolver
  children?: ReactNode
}

interface DropdownBaseProps {
  /** Visible label; names the `combobox` element. */
  label?: string
  /** Names the `combobox` element when there is no visible label. */
  "aria-label"?: string
  placeholder?: string
  disabled?: boolean
  required?: boolean
  /** The error message: shown in a `role="alert"` element; marks the `combobox` element `aria-invalid`. */
  error?: string
  /**
   * Marks the field invalid with no error line (1.3.0, ruling M-35): `aria-invalid="true"` on the `combobox` element
   * and the danger border, on both engines, for fixed options and a list or entity source alike. For a box whose
   * message is shown elsewhere (a table cell, a group's one message). With `error` the line is shown as before; left
   * out or `false`, nothing changes.
   */
  invalid?: boolean
  /** The form field name. */
  name?: string
  clearable?: boolean
  /** Default `"auto"`. */
  search?: DropdownSearch
  /** Overrides the engine rule (DS-4). */
  engine?: DropdownEngine
  /** Default `"list"`. */
  presentation?: DropdownPresentation
  /** Only `false`: the use site may restrict adding, never grant it (DS-118). */
  create?: false
  /** Default `"form"`. */
  context?: DropdownContext
  className?: string
  /**
   * `"filter"`: the list-filter look of the kit Select's `variant="filter"`, on either engine (1.1.0, ruling M-11). The
   * look only: a filter site also sets `context="filter"` (DS-118). Default: the form field.
   */
  variant?: "field" | "filter"
  /** The field fits its content instead of filling the width (filter toolbars), on either engine (1.1.0, M-11). */
  fit?: boolean
  /**
   * Labels for chosen ids that neither the options nor the source's `selected` hold (1.1.0, ruling M-14), for example
   * the name stored on the record. Such an id is kept, never dropped (DS-126): it reads "Loading…" while a load or a
   * check of the value runs, then its label here, else "Unknown value"; never the raw id.
   */
  selectedLabels?: Readonly<Record<string, string>>
  /**
   * The open list's empty row while nothing is typed (2.1.0), in place of "No options", on either engine: guidance for
   * an empty list ("Type a code or what you sell, …"). Still a `role="status"` row; while more pages exist the row
   * reads "None found yet. Load more to look further." as before. Left out, nothing changes.
   */
  emptyText?: string
  /**
   * The open list's empty row when a typed text leaves no option in the list (2.1.0), in place of "No matches" on the
   * search box: a search sent to the source (a paged source or `search="server"`) that found nothing, or a source with
   * no option at all. While more pages exist the row reads "None found yet. Load more to look further." as before. A
   * search box that filters loaded options in the browser keeps the Combobox's own "No matches" when the typed text
   * hides them all. Left out, nothing changes.
   */
  noMatchesText?: string
}

type DropdownSourceProps =
  | {
      options: readonly DropdownOption[]
      /**
       * The options are still being fetched (fixed options fed from a query) (1.2.0, ruling M-31): a held value reads
       * "Loading…", never "Unknown value", and the list shows its loading state (before the first options, the busy
       * disabled trigger; after, a status row in the open list). Left out or `false`, nothing changes. A `list` or
       * `entity` source reports its own status instead.
       */
      loading?: boolean
      list?: never
      entity?: never
      filter?: never
    }
  | {
      [K in DropdownListName]: {
        list: K
        filter?: DropdownListFilter<K>
        options?: never
        loading?: never
        entity?: never
      }
    }[DropdownListName]
  | {
      [K in DropdownEntityName]: {
        entity: K
        filter?: DropdownEntityFilter<K>
        options?: never
        loading?: never
        list?: never
      }
    }[DropdownEntityName]

interface DropdownSingleValueProps {
  multiple?: false
  /** `null` = nothing chosen. */
  value?: string | null
  onValueChange?: (value: string | null) => void
}

interface DropdownMultipleValueProps {
  multiple: true
  value?: string[]
  onValueChange?: (value: string[]) => void
}

export type DropdownSingleProps = DropdownBaseProps &
  DropdownSourceProps &
  DropdownSingleValueProps
export type DropdownMultipleProps = DropdownBaseProps &
  DropdownSourceProps &
  DropdownMultipleValueProps
export type DropdownProps = DropdownSingleProps | DropdownMultipleProps

type OmitFromEach<T, K extends PropertyKey> = T extends unknown
  ? Omit<T, K>
  : never

/**
 * The props of `DropdownField` (DS-46; the component is in compositions/form-field.tsx beside `SelectField`): the
 * props of `Dropdown` without `value`, `onValueChange`, `error` and `name`, which come from the TanStack field. The
 * field's value is `string | null`, or `string[]` with `multiple`.
 */
export type DropdownFieldProps = OmitFromEach<
  DropdownProps,
  "value" | "onValueChange" | "error" | "name"
>

const DropdownResolverContext = createContext<DropdownResolver | null>(null)

/** Provides the `DropdownResolver` to every `Dropdown` below it (DS-20). Renders its children and nothing else. */
export function DropdownResolverProvider(
  props: DropdownResolverProviderProps
): ReactNode {
  return (
    <DropdownResolverContext value={props.resolver}>
      {props.children}
    </DropdownResolverContext>
  )
}

/** The one choice field (DS-2). Contract: the header of this file. */
export function Dropdown(props: DropdownProps): ReactNode {
  return routeDropdown(props)
}

/**
 * Kit-internal, not exported from the package (1.1.0, ruling M-11): what the form kit's `SelectField` adds to the
 * Dropdown it draws. `invalid` marks the control invalid (`aria-invalid`, the danger border) without the Dropdown's own
 * error line, because `SelectField`'s `FormField` row already shows and announces the error once. From 1.3.0 the
 * public `Dropdown` takes the same `invalid` (ruling M-35); app code uses that one.
 */
export interface DropdownControlProps {
  invalid?: boolean
}

/** Kit-internal (1.1.0): the Dropdown with `DropdownControlProps`; `SelectField` renders it. */
export function DropdownControl(
  props: DropdownProps & DropdownControlProps
): ReactNode {
  return routeDropdown(props)
}

type DropdownConfig = DropdownProps & DropdownControlProps

function routeDropdown(config: DropdownConfig): ReactNode {
  if (config.list !== undefined)
    return <SourcedDropdown config={config} kind="list" name={config.list} />
  if (config.entity !== undefined)
    return (
      <SourcedDropdown config={config} kind="entity" name={config.entity} />
    )
  return (
    <FixedDropdown config={config} options={config.options ?? NO_OPTIONS} />
  )
}

// ---------------------------------------------------------------------------------------------------------------
// Implementation (P-1). Nothing below is exported.
// ---------------------------------------------------------------------------------------------------------------

const NO_OPTIONS: readonly DropdownOption[] = []
const NO_IDS: readonly string[] = []
const noop = () => {}

/** The error line under the field: the same literal as the form field shell (`FormField`, Input). */
const ERROR_TEXT =
  "text-danger-text text-[length:var(--sf-field-error-size,var(--sf-text-xs))] leading-[var(--sf-field-error-leading,calc(1/0.75))]"
/** A status row in the plain list's popup (the search box has its own, `Combobox` `status`). */
const STATUS_ROW = "text-fg-muted px-2 py-1.5 text-xs"
const LOAD_FAILED = "Could not load the options"
/** The stand-ins for a chosen id with no option (M-14): while a load or a value check runs, and after it. */
const STAND_IN_LOADING = "Loading…"
const STAND_IN_UNKNOWN = "Unknown value"
/** The loaded pages hold no option, or none the typed text keeps, while more pages exist (1.2.1, the P-7 note). */
const NONE_FOUND_YET = "None found yet. Load more to look further."

function missingResolver(kind: "list" | "entity", name: string): never {
  throw new Error(`Dropdown: no resolver for ${kind} "${name}"`)
}

/** The value as ids: `null` and `undefined` are none. */
function idsOf(value: string | readonly string[] | null | undefined) {
  if (value === null || value === undefined) return NO_IDS
  return typeof value === "string" ? [value] : value
}

/** The option's full path, its ancestors then its own label (DS-81), or `undefined` when it has no path. */
function fullPathOf(option: DropdownOption): string | undefined {
  return option.path && option.path.length > 0
    ? [...option.path, option.label].join(" / ")
    : undefined
}

/** What the field holds while the person uses it; the source sees part of it as `DropdownSourceLive` (DS-29). */
interface DropdownFieldState {
  multiple: boolean
  /** The chosen ids now. */
  chosen: readonly string[]
  /** Sets the value (when uncontrolled) and reports it through `onValueChange`. Reads the latest value. */
  commit(next: readonly string[]): void
  /** Adds one id (multiple) or makes it the value (single), against the latest value. */
  choose(id: string): void
  open: boolean
  setOpen(open: boolean): void
  /** The typed search text (the search box only). */
  query: string
  setQuery(query: string): void
  live: DropdownSourceLive
}

function useDropdownField(config: DropdownConfig): DropdownFieldState {
  const multiple = config.multiple === true
  const controlled = config.value !== undefined
  const [inner, setInner] = useState<readonly string[]>(NO_IDS)
  const chosen = controlled ? idsOf(config.value) : inner
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")

  const report = (next: readonly string[]) => {
    if (!controlled) setInner(next)
    if (config.multiple === true) config.onValueChange?.([...next])
    else config.onValueChange?.(next[0] ?? null)
  }
  // The latest value and reporter, for calls that come after a render (the source's `clearInvalid`, a create).
  const latest = useRef({ chosen, report })
  useEffect(() => {
    latest.current = { chosen, report }
  })

  const commit = useCallback((next: readonly string[]) => {
    latest.current.report(next)
  }, [])
  const choose = useCallback(
    (id: string) => {
      const now = latest.current.chosen
      if (!multiple) latest.current.report([id])
      else if (!now.includes(id)) latest.current.report([...now, id])
    },
    [multiple]
  )
  const clearInvalid = useCallback((ids: readonly string[]) => {
    const drop = new Set(ids)
    const now = latest.current.chosen
    const next = now.filter((id) => !drop.has(id))
    if (next.length !== now.length) latest.current.report(next)
  }, [])

  const valueKey = chosen.join("\u0000")
  const value = useMemo(
    () => (valueKey === "" ? NO_IDS : valueKey.split("\u0000")),
    [valueKey]
  )
  const live = useMemo<DropdownSourceLive>(
    () => ({ search: query, value, open, clearInvalid }),
    [query, value, open, clearInvalid]
  )
  return {
    multiple,
    chosen: value,
    commit,
    choose,
    open,
    setOpen,
    query,
    setQuery,
    live,
  }
}

function FixedDropdown({
  config,
  options,
}: {
  config: DropdownConfig
  options: readonly DropdownOption[]
}) {
  const field = useDropdownField(config)
  const chosen = field.chosen
  // M-31: options fed from a query report its pending state as a load, as a source does (the first-load trigger, the
  // loading status row, the "Loading…" stand-in for a held value).
  const loading = config.loading === true
  const state = useMemo<DropdownSourceState>(
    () => ({
      status: loading ? "loading" : "ready",
      options,
      selected: options.filter((option) => chosen.includes(option.value)),
      paged: false,
      hasMore: false,
      loadMore: noop,
      retry: noop,
    }),
    [options, chosen, loading]
  )
  // L-4 (M-14): fixed options settle once there are any (a caller that feeds them from a query passes none at first).
  return (
    <DropdownView
      config={config}
      field={field}
      state={state}
      settled={options.length > 0}
    />
  )
}

function SourcedDropdown({
  config,
  kind,
  name,
}: {
  config: DropdownConfig
  kind: "list" | "entity"
  name: string
}) {
  const resolver =
    useContext(DropdownResolverContext) ?? missingResolver(kind, name)
  const field = useDropdownField(config)
  const multiple = config.multiple === true
  const search = config.search ?? "auto"
  const context = config.context ?? "form"
  const restricted = config.create === false
  const filter: unknown = config.filter
  const request = useMemo<DropdownSourceRequest>(
    () => ({
      kind,
      name,
      filter,
      multiple,
      search,
      context,
      ...(restricted ? { create: false as const } : {}),
    }),
    [kind, name, filter, multiple, search, context, restricted]
  )
  const state = resolver.useSource(request, field.live)
  // A source's options settle with its first load that succeeds. Its choices come from data, so `search="auto"`
  // gives the search box at any size (OD-13).
  return (
    <DropdownView config={config} field={field} state={state} settled source />
  )
}

function DropdownView({
  config,
  field,
  state,
  settled,
  source = false,
}: {
  config: DropdownConfig
  field: DropdownFieldState
  state: DropdownSourceState
  /** The options are the field's real options, not a stand-in list while the caller still fetches them (L-4). */
  settled: boolean
  /** The options come from a `list` or `entity` source (OD-13): `search="auto"` searches at any size. */
  source?: boolean
}) {
  const multiple = field.multiple
  const inFilter = config.context === "filter"
  // DS-118: the use site may only take adding away; `create={true as never}` is not `false` and grants nothing.
  const restricted = config.create === false || inFilter
  const clearable = Boolean(config.clearable) || inFilter
  const required = Boolean(config.required) && !inFilter
  const search = config.search ?? "auto"
  const fieldName = config.label ?? config["aria-label"] ?? "selection"
  const errorId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const pathId = `${errorId}-path`
  /** Moves focus to the field's `combobox` element (the trigger or the search input). Handlers and effects only. */
  const focusField = () => {
    rootRef.current?.querySelector<HTMLElement>('[role="combobox"]')?.focus()
  }

  // M-1 (M-14): Retry stays, busy, while the load it asked for runs, and Load more while its page loads, so the focus
  // on them stays. When a pressed one goes away with focus on it (the load succeeded, the last page came), focus moves
  // to the field instead of the page.
  const [settledStatus, setSettledStatus] = useState<
    DropdownSourceState["status"] | null
  >(state.status === "loading" ? null : state.status)
  if (state.status !== "loading" && state.status !== settledStatus)
    setSettledStatus(state.status)
  const loading = state.status === "loading"
  const retryShown =
    state.status === "error" || (loading && settledStatus === "error")
  const pressed = useRef<HTMLElement | null>(null)
  useEffect(() => {
    const button = pressed.current
    if (button === null) return
    if (button.isConnected) {
      // Focus left the button some other way: it is not ours to move any more.
      if (document.activeElement !== button) pressed.current = null
      return
    }
    pressed.current = null
    const active = document.activeElement
    if (active === null || active === document.body) focusField()
  })
  /** A press of Retry or Load more: nothing while a load runs (the button is busy); else remembers the button and runs. */
  const press = (event: ReactMouseEvent<HTMLElement>, run: () => void) => {
    if (loading) return
    pressed.current = event.currentTarget
    run()
  }
  const busyWhileLoading = loading
    ? { "aria-busy": true, "aria-disabled": true }
    : {}

  // DS-4, DS-23, L-4 (M-14): the engine is chosen from settled options (a source's first load that succeeds; fixed
  // options once there are any) and then kept for the life of the field. Before they settle it follows the options,
  // but it never switches while the popup is open or the field has focus: the switch waits until both have ended.
  const ready = state.status === "ready"
  const engineInput = {
    ...(config.engine ? { engine: config.engine } : {}),
    multiple,
    search,
    paged: state.paged,
    source,
    size: state.options.length,
  }
  const [engine, setEngine] = useState<{
    engine: DropdownEngine
    settled: boolean
  } | null>(() =>
    ready ? { engine: resolveDropdownEngine(engineInput), settled } : null
  )
  const [focused, setFocused] = useState(false)
  if (
    ready &&
    (engine === null || (!engine.settled && !field.open && !focused))
  ) {
    const next = resolveDropdownEngine(engineInput)
    if (engine === null || next !== engine.engine || settled !== engine.settled)
      setEngine({ engine: next, settled })
  }
  const current: DropdownEngine | null =
    engine?.engine ?? (ready ? resolveDropdownEngine(engineInput) : null)
  // Focus is followed only while the engine may still change (no render per focus once it is kept).
  const followFocus =
    engine === null || !engine.settled
      ? {
          onFocus: () => setFocused(true),
          onBlur: (event: ReactFocusEvent<HTMLDivElement>) => {
            const to = event.relatedTarget
            if (!(to instanceof Node && event.currentTarget.contains(to)))
              setFocused(false)
          },
        }
      : {}

  // Options created in this field: their label shows until the source has them (DS-25).
  const [created, setCreated] = useState<readonly DropdownOption[]>(NO_OPTIONS)
  const [creating, setCreating] = useState<{
    action: DropdownCreateAction
    typed: string
  } | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)

  const chosenSet = new Set(field.chosen)
  // DS-26, DS-36: an archived option is offered only while it is the current value.
  const listed = state.options.filter(
    (option) => !option.archived || chosenSet.has(option.value)
  )
  const listedIds = new Set(listed.map((option) => option.value))
  const known = new Map<string, DropdownOption>()
  for (const option of [...created, ...state.selected, ...state.options])
    known.set(option.value, option)
  // Chosen options the loaded list does not hold (outside a page, just created): shown by label. An id nothing names
  // is kept with a stand-in (M-14, DS-126): the engine then keeps it in the value, a multiple field keeps its chip and
  // reports it with the next pick, and the field never looks empty or shows the raw id. Only `clearInvalid` drops one.
  const resolving = state.status === "loading" || state.busy === true
  const standIn = (id: string): DropdownOption => ({
    value: id,
    label: resolving
      ? STAND_IN_LOADING
      : (config.selectedLabels?.[id] ?? STAND_IN_UNKNOWN),
  })
  const outside = field.chosen
    .filter((id) => !listedIds.has(id))
    .map((id) => known.get(id) ?? standIn(id))

  const query = current === "combobox" ? field.query : ""
  const searching = query.trim() !== ""
  // DS-81: the trigger and chips carry the full path; a search matches the path; a match shows its path.
  const toRow = (option: DropdownOption): SelectOption & ComboboxOption => {
    const path = option.path && option.path.length > 0 ? option.path : null
    const description =
      searching && path ? path.join(" / ") : option.description
    const full = fullPathOf(option)
    return {
      value: option.value,
      label: option.label,
      ...(option.group ? { group: option.group } : {}),
      ...(description ? { description } : {}),
      ...(option.disabled ? { disabled: true } : {}),
      ...(option.archived ? { archived: true } : {}),
      ...(option.depth !== undefined ? { depth: option.depth } : {}),
      ...(full ? { title: full } : {}),
      ...(path ? { keywords: path } : {}),
    }
  }

  const offeredCreate =
    !restricted && !config.disabled ? state.create : undefined
  const offeredManage =
    !restricted && !config.disabled ? state.manage : undefined

  const openCreate = () => {
    if (!offeredCreate) return
    // The action row is chosen in the open list with the typed text still in the search box (owner 2026-12-11).
    setCreating({ action: offeredCreate, typed: query })
    field.setOpen(false)
    setDialogOpen(true)
  }
  const createCtx: DropdownCreateContext | null = creating
    ? {
        typed: creating.typed,
        done: (option) => {
          setCreated((before) => [
            ...before.filter((o) => o.value !== option.value),
            option,
          ])
          field.choose(option.value)
          setDialogOpen(false)
        },
        cancel: () => {
          setDialogOpen(false)
        },
      }
    : null

  // DS-24, reversed by the owner on 2026-12-11 ("I am seeing the add new client outside of the dropdown i want you to add
  // inside the dropdown"): Add New and Manage are action rows at the end of the open list on both engines (`listActions`
  // of the kit Select and Combobox), never beside or under the trigger.
  const listActions: ListAction[] = []
  if (offeredCreate)
    listActions.push({
      label: offeredCreate.label,
      icon: <Plus aria-hidden className="size-4" />,
      onSelect: openCreate,
    })
  if (offeredManage)
    listActions.push({
      label: offeredManage.label,
      onSelect: () => {
        field.setOpen(false)
        offeredManage.onOpen()
      },
    })
  const listActionsProp = listActions.length > 0 ? { listActions } : {}

  const clearButton =
    clearable && field.chosen.length > 0 && !config.disabled ? (
      <IconButton
        label={`Clear ${fieldName}`}
        variant="ghost"
        size="sm"
        onClick={() => {
          field.commit(NO_IDS)
          // The Clear button goes away with the value: focus moves to the field, not to the page (M-11, M-14).
          focusField()
        }}
      >
        <X aria-hidden className="size-4" />
      </IconButton>
    ) : null
  // A clearable field always passes `actions` (null without a value), so its row and trigger are one element tree
  // whether Clear is shown or not, and a pick or a clear never mounts the trigger again (M-11, P-6a/2).
  const actionsProp = clearable ? { actions: clearButton } : {}

  const shared = {
    ...(config.label ? { label: config.label } : {}),
    ...(config["aria-label"] ? { "aria-label": config["aria-label"] } : {}),
    ...(config.placeholder ? { placeholder: config.placeholder } : {}),
    ...(config.disabled ? { disabled: true } : {}),
    ...(required ? { required: true } : {}),
    ...(config.name ? { name: config.name } : {}),
    ...(config.error || config.invalid === true ? { invalid: true } : {}),
    ...(config.error ? { "aria-describedby": errorId } : {}),
    ...(state.busy ? { busy: true } : {}),
    ...(config.variant ? { variant: config.variant } : {}),
    ...(config.fit ? { fit: true } : {}),
    open: field.open,
    onOpenChange: field.setOpen,
  }

  let control: ReactNode
  if (current === null) {
    // No engine before the first load has ended: one disabled trigger, busy while the load runs (DD-9).
    control = (
      <SelectView
        {...shared}
        options={[]}
        value={null}
        open={false}
        disabled
        placeholder={
          state.status === "loading"
            ? "Loading…"
            : (config.placeholder ?? "Select…")
        }
        {...(state.status === "loading" ? { busy: true } : {})}
      />
    )
  } else if (current === "select") {
    const statusRow =
      state.status === "loading" ? (
        <div role="status" className={STATUS_ROW}>
          Loading…
        </div>
      ) : state.status === "error" ? (
        <div role="status" className={cn(STATUS_ROW, "text-danger-text")}>
          {state.errorMessage ?? LOAD_FAILED}
        </div>
      ) : listed.length === 0 ? (
        <div role="status" className={STATUS_ROW}>
          {state.hasMore ? NONE_FOUND_YET : (config.emptyText ?? "No options")}
        </div>
      ) : null
    const footer =
      statusRow || retryShown || state.hasMore ? (
        <>
          {statusRow}
          {retryShown ? (
            <Button
              variant="ghost"
              size="sm"
              {...busyWhileLoading}
              onClick={(event) => press(event, state.retry)}
            >
              Retry
            </Button>
          ) : null}
          {state.hasMore ? (
            <Button
              variant="ghost"
              size="sm"
              {...busyWhileLoading}
              onClick={(event) => press(event, state.loadMore)}
            >
              Load more
            </Button>
          ) : null}
        </>
      ) : null
    // DS-81: the trigger is described by the chosen option's full path (the kit Select sets it as the title).
    const chosenOption =
      field.chosen[0] === undefined ? undefined : known.get(field.chosen[0])
    const chosenPath = chosenOption ? fullPathOf(chosenOption) : undefined
    const describedBy =
      [config.error ? errorId : undefined, chosenPath ? pathId : undefined]
        .filter(Boolean)
        .join(" ") || undefined
    // The kit Select's list is not modal (Select 2.0.0, M-39/4-2): Clear beside the field can be pressed while it is
    // open (M-44 (3)), and the plain list behaves as the search box's list.
    control = (
      <>
        <SelectView
          {...shared}
          {...(describedBy ? { "aria-describedby": describedBy } : {})}
          options={[...listed, ...outside].map(toRow)}
          value={field.chosen[0] ?? null}
          onValueChange={(next) => field.commit([next])}
          {...(footer ? { footer } : {})}
          {...listActionsProp}
          {...actionsProp}
        />
        {chosenPath ? (
          // Read as the trigger's description only (hidden: it is not read twice).
          <span id={pathId} hidden>
            {chosenPath}
          </span>
        ) : null}
      </>
    )
  } else {
    const status: ComboboxStatus | undefined =
      state.status === "loading"
        ? "loading"
        : state.status === "error"
          ? "error"
          : listed.length === 0
            ? "empty"
            : undefined
    const statusMessage =
      status === "error"
        ? (state.errorMessage ?? LOAD_FAILED)
        : status === "empty"
          ? state.hasMore
            ? NONE_FOUND_YET
            : searching
              ? (config.noMatchesText ?? "No matches")
              : config.emptyText
          : undefined
    // DS-3: `"server"` sends the text to the source and the kit does not filter; a paged source searches itself.
    const filterLocally = !(
      search === "server" ||
      (search === "auto" && state.paged)
    )
    const comboboxShared = {
      ...shared,
      // OD-21: the search box shows a search icon at its start, so a person sees they can type (the plain list keeps
      // its chevron only). The icon is aria-hidden; the name is unchanged.
      searchIcon: true,
      options: listed.map(toRow),
      ...(outside.length > 0 ? { selectedOptions: outside.map(toRow) } : {}),
      filterLocally,
      onInputValueChange: (text: string, details: { reason: string }) => {
        const typed =
          details.reason === "input-change" || details.reason === "input-clear"
        field.setQuery(typed ? text : "")
      },
      ...(status ? { status } : {}),
      ...(statusMessage ? { statusMessage } : {}),
      // M-5: no Retry in the popup, which the keyboard cannot reach; a failed load puts Retry beside the field.
      // L-5 (M-14): a source that pages passes `onLoadMore` also after its last page, so the Combobox renders every
      // loaded page and the keyboard highlight can reach the last loaded option past `maxResults`.
      ...(state.hasMore ? { hasMore: true } : {}),
      ...(state.hasMore || state.paged ? { onLoadMore: state.loadMore } : {}),
      ...listActionsProp,
      ...actionsProp,
    }
    control = multiple ? (
      <Combobox
        {...comboboxShared}
        multiple
        value={[...field.chosen]}
        onValueChange={(next) => field.commit(next)}
      />
    ) : (
      <Combobox
        {...comboboxShared}
        value={field.chosen[0] ?? null}
        onValueChange={(next) => field.commit(next === null ? NO_IDS : [next])}
      />
    )
  }

  return (
    <div
      ref={rootRef}
      data-slot="dropdown"
      className={cn(
        "flex flex-col gap-[var(--sf-field-gap,calc(var(--spacing)*1.5))]",
        config.className
      )}
      {...followFocus}
    >
      {control}
      {retryShown && current !== "select" ? (
        // The first load failed: no popup can open yet, so the message and Retry stand with the trigger (DD-9). On the
        // search box a later load that fails puts them here too (M-5): Tab cannot reach a button in its popup. While
        // the load Retry asked for runs, Retry stays (busy) without the message (M-14).
        <div
          data-slot="dropdown-load-error"
          className="flex items-center gap-2"
        >
          {state.status === "error" ? (
            <p role="alert" className={ERROR_TEXT}>
              {state.errorMessage ?? LOAD_FAILED}
            </p>
          ) : null}
          <Button
            variant="outline"
            size="sm"
            {...busyWhileLoading}
            onClick={(event) => press(event, state.retry)}
          >
            Retry
          </Button>
        </div>
      ) : null}
      {config.error ? (
        <p id={errorId} role="alert" className={ERROR_TEXT}>
          {config.error}
        </p>
      ) : null}
      {creating ? (
        <Dialog
          open={dialogOpen}
          onOpenChange={(next) => {
            if (!next) setDialogOpen(false)
          }}
          onOpenChangeComplete={(next) => {
            if (!next) setCreating(null)
          }}
          title={creating.action.label}
        >
          {createCtx ? creating.action.render(createCtx) : null}
        </Dialog>
      ) : null}
    </div>
  )
}
