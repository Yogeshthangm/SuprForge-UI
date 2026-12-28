"use client"

import { Combobox as BaseCombobox } from "@base-ui/react/combobox"
import { Check, ChevronsUpDown, Search, X } from "lucide-react"
import {
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react"

import { cn } from "../lib/cn"
import { Button } from "./button"
import { popupItemClass, popupSurface } from "./overlay-shared"
import {
  cancelListAction,
  closedByKeyboard,
  groupOptions,
  ListActionContent,
  listActionIndex,
  listActionMatchLabel,
  listActionRowClass,
  listActionsClass,
  listActionsScrollPadding,
  listActionValue,
  ListPopupElement,
  OptionExtras,
  optionGroupLabelClass,
  optionIndentStyle,
  type ListAction,
} from "./select"

export interface ComboboxOption {
  value: string
  label: string
  /** Options with the same `group` are listed under that heading, in the order the groups first appear (1.1.0). */
  group?: string
  /** A second, muted line under the label (1.1.0). */
  description?: string
  /** Shown, not selectable (1.1.0). */
  disabled?: boolean
  /** Shown with an "Archived" badge (1.1.0). */
  archived?: boolean
  /** Hierarchy depth, 0 for a root (1.1.0): indents the row as `SelectOption.depth` does. */
  depth?: number
  /** The option's full name, such as a category's path: `title` and description of its chip and of the input (1.1.0). */
  title?: string
  /** Further words the search matches besides the label, such as a category's ancestors (1.1.0). */
  keywords?: readonly string[]
}

/** A status row in the popup (1.1.0): a load running, nothing to choose from, or a failed load (with Retry). */
export type ComboboxStatus = "loading" | "empty" | "error"

interface ComboboxBaseProps {
  options: ComboboxOption[]
  label?: string
  placeholder?: string
  disabled?: boolean
  className?: string
  "aria-label"?: string
  /** Ids of elements that describe the input (an error message), besides the chosen option's `title` (1.1.0). */
  "aria-describedby"?: string
  /**
   * Most options rendered at once (default 100). Large lists (M08: 10,000 options rendered 10,000 DOM nodes and took
   * 0.5-0.6 s to open in jsdom alone) show the first N matches and an announced 'type to narrow' status instead.
   */
  maxResults?: number
  /** Marks the value invalid: `aria-invalid` on the input and the danger border (1.1.0). */
  invalid?: boolean
  /** `aria-required` on the input; a form's native validation also sees it (1.1.0). */
  required?: boolean
  /** The form field name: the chosen values are submitted under it (1.1.0). */
  name?: string
  /** `aria-busy="true"` on the input: the value is being checked (1.1.0). */
  busy?: boolean
  /**
   * Called when the text in the input changes (1.1.0). `reason` is Base UI's: `"input-change"` and `"input-clear"` when
   * the person typed or cleared it; other reasons when the combobox wrote it (a pick, a reset on close).
   */
  onInputValueChange?: (value: string, details: { reason: string }) => void
  /** `false`: the options are already the matches (a server search); the combobox does not filter them (1.1.0). */
  filterLocally?: boolean
  /**
   * A status row in the popup instead of "No matches" (1.1.0), which reads "None found yet. Load more to look
   * further." while `hasMore` and `onLoadMore` are given.
   */
  status?: ComboboxStatus
  /** The text of the status row; defaults: "Loading…", "No options", "Could not load the options" (1.1.0). */
  statusMessage?: string
  /** With `status="error"`: a Retry button that calls it (1.1.0). */
  onRetry?: () => void
  /**
   * More options exist: a "Load more" button after the list calls `onLoadMore` (1.1.0); it stays, busy, while
   * `status` is `"loading"`, and a press leaves focus in the input.
   */
  hasMore?: boolean
  /**
   * Given, the options come in pages (1.1.0): every loaded option is rendered (`maxResults` does not bound them), so
   * the keyboard highlight reaching the last loaded option can ask for the next page (with `hasMore`).
   */
  onLoadMore?: () => void
  /** Chosen options that are not in `options` (outside a loaded page): shown by label, not listed (1.1.0). */
  selectedOptions?: ComboboxOption[]
  /** Controlled open state of the popup (1.1.0). */
  open?: boolean
  /** Called when the popup opens or closes (1.1.0). */
  onOpenChange?: (open: boolean) => void
  /**
   * Content after the option list, inside the popup and outside the `listbox` (1.1.0). It stays at the bottom while the
   * options scroll, unless `listActions` are given (they stay there instead). Tab cannot reach a button in it.
   */
  footer?: ReactNode
  /**
   * Action rows at the end of the open list (1.1.0, owner 2026-12-11): "+ Add New <singular>", "Manage <plural>…".
   * Each is a `role="option"` row named by its `label`, after the options, below a separator, drawn as an action
   * (accent text, its `icon`) and kept in view at the bottom of the list while the options scroll. Typing never
   * filters it away; text that matches no option shows "No matches" with the rows. The arrow keys reach it as an
   * option, so a keyboard user reaches it with focus in the input; Enter or a click runs `onSelect` and closes the list,
   * and the value never changes (nothing is added with `multiple`). A list bounded by `maxResults` keeps the rows after
   * the matches it shows.
   */
  listActions?: readonly ListAction[]
  /**
   * Controls beside the input (single: inside the field, before the chevron; multiple: after the chips) (1.1.0). Pass
   * `null` while there is none: with multiple the chips then keep their place in the same row and are never mounted
   * again, so the input keeps focus.
   */
  actions?: ReactNode
  /** `"filter"`: the list-filter look of the kit Select's `variant="filter"` (40 px, filter radius, surface fill, 13 px text, content width) (1.1.0). */
  variant?: "field" | "filter"
  /** The field fits its content instead of filling the width (filter toolbars), as the Select's `fit` (1.1.0). */
  fit?: boolean
  /**
   * A search icon at the start of the box (1.1.0, OD-21), so a person sees they can type: the kit (lucide) `Search`,
   * `aria-hidden`, drawn as the frame's first flex item, so the text starts after it. The accessible name is unchanged.
   * The kit `Dropdown` sets it on its search box; left out, the markup is unchanged.
   */
  searchIcon?: boolean
}

export interface ComboboxSingleProps extends ComboboxBaseProps {
  multiple?: false
  value?: string | null
  onValueChange?: (value: string | null) => void
}

export interface ComboboxMultipleProps extends ComboboxBaseProps {
  multiple: true
  value?: string[]
  onValueChange?: (value: string[]) => void
}

export type ComboboxProps = ComboboxSingleProps | ComboboxMultipleProps

const POPUP = cn(
  popupSurface(),
  "max-h-[min(var(--available-height),18rem)] w-[var(--anchor-width)] overflow-y-auto p-1"
)
const ITEM = cn(popupItemClass, "data-[selected]:font-medium")
/*
 * Field geometry as Input (A03/A04, WP02): min-h-field-md (Atlas 42 px), text-control-size (Atlas 16 px, ui-v4
 * `.ui-v4-combobox__trigger` / `.ui-v4-multi-select__trigger`), label font-control, label gap --sf-field-gap (optional,
 * fallback = the pre-WP02 6 px). Multi-select chips read optional chip hooks (Atlas = ui-v4
 * `.ui-v4-multi-select__chip`: chip-bg / chip-fg, 14 px, regular weight, 26 px with an 18 px remove button); unset, they
 * keep the accent-soft chip (12 px, medium, h-6 with a size-4 remove, both following density through --spacing). The
 * chip keeps text-xs's line-height ratio (1/0.75) at every size: its height is fixed, so this only pins the glyph
 * position (WebAlly glass stays pixel-identical).
 */
const FIELD_TEXT = "text-control-size leading-normal"
const FIELD =
  "flex min-h-field-md w-full flex-wrap items-center gap-1 rounded-control border border-control bg-surface px-2 py-1 text-fg " +
  FIELD_TEXT +
  " transition-[border-color,box-shadow] duration-(--sf-duration-fast) ease-sf focus-within:border-ring focus-within:ring-2 focus-within:ring-ring"
/**
 * The list-filter look (1.1.0): the kit Select's `variant="filter"` trigger (40 px, --sf-radius-filter, surface fill,
 * 13 px text, content width) drawn as the field frame, so a filter looks the same on either Dropdown engine.
 */
const FIELD_FILTER_TEXT = "text-[13px] leading-normal"
const FIELD_FILTER =
  "flex min-h-10 w-fit flex-wrap items-center gap-1 rounded-[var(--sf-radius-filter,var(--sf-radius-control))] border border-control bg-surface px-3 py-1 text-fg " +
  FIELD_FILTER_TEXT +
  " transition-[border-color,box-shadow] duration-(--sf-duration-fast) ease-sf focus-within:border-ring focus-within:ring-2 focus-within:ring-ring"
/** The default frame at its content width (`fit`). */
const FIELD_FIT = FIELD.replace("w-full", "w-fit")
/** The danger border of an invalid field (as Input and Select: --sf-danger-border). */
const FIELD_INVALID =
  "border-[color:var(--sf-danger-border,var(--sf-danger,currentColor))]"
const CHIP =
  "inline-flex h-[var(--sf-field-chip-h,calc(var(--spacing)*6))] items-center gap-1 rounded-pill bg-[var(--sf-field-chip-bg,var(--sf-accent-soft))] pl-2 pr-1 " +
  "text-[length:var(--sf-field-chip-text,var(--sf-text-xs))] leading-[calc(1/0.75)] font-[var(--sf-field-chip-weight,500)] text-[color:var(--sf-field-chip-fg,var(--sf-accent-text))] outline-none"
const CHIP_REMOVE =
  "inline-flex size-[calc(var(--sf-field-chip-h,calc(var(--spacing)*6))_-_var(--spacing)*2)] items-center justify-center rounded-pill hover:bg-accent/15"
const STATUS_TEXT: Record<ComboboxStatus, string> = {
  loading: "Loading…",
  empty: "No options",
  error: "Could not load the options",
}
/** No option shows (none loaded, or the typed text hides them) while more pages exist (1.1.0, the P-7 note). */
const NONE_FOUND_YET = "None found yet. Load more to look further."
/** The class of the empty row ("No matches"). */
const EMPTY_ROW = "text-fg-muted px-2 py-3 text-center empty:hidden"
/** The group of the action rows in a grouped list: never a group label of the options. */
const ACTION_GROUP = "\u0000sf-list-actions"

/** A list group as Base UI's grouped `items` hold it. */
interface OptionGroup {
  value: string
  items: ComboboxOption[]
}

function isActionRow(item: ComboboxOption): boolean {
  return listActionIndex(item.value) !== -1
}

/** The filtered rows, groups flattened. */
function flatRows(
  filtered: readonly (ComboboxOption | OptionGroup)[]
): ComboboxOption[] {
  return filtered.flatMap((entry) =>
    "items" in entry && Array.isArray(entry.items)
      ? entry.items
      : [entry as ComboboxOption]
  )
}

/**
 * The rows of a list with action rows (1.1.0, owner 2026-12-11): the options (or their groups) Base UI's filter keeps,
 * then the action rows in one box at the end of the `listbox`, in the order of Base UI's filtered items, so the keyboard
 * highlight walks them in the order drawn. Rendered inside `Combobox.List`.
 */
function RowsWithActions({
  renderOption,
  renderGroup,
  renderAction,
}: {
  renderOption: (item: ComboboxOption) => ReactNode
  renderGroup: ((group: OptionGroup) => ReactNode) | null
  renderAction: (item: ComboboxOption) => ReactNode
}) {
  const filtered = BaseCombobox.useFilteredItems() as readonly (
    ComboboxOption | OptionGroup
  )[]
  const rows: ReactNode[] = []
  const actions: ComboboxOption[] = []
  for (const entry of filtered) {
    if (renderGroup && "items" in entry) {
      if (entry.value === ACTION_GROUP) actions.push(...entry.items)
      else rows.push(renderGroup(entry))
    } else {
      const item = entry as ComboboxOption
      if (isActionRow(item)) actions.push(item)
      else rows.push(renderOption(item))
    }
  }
  return (
    <>
      {rows}
      {actions.length > 0 ? (
        <div data-slot="list-actions" className={listActionsClass}>
          {actions.map(renderAction)}
        </div>
      ) : null}
    </>
  )
}

/**
 * The empty row of a list with action rows: Base UI's `Empty` shows its text only when no row at all is left, and the
 * action rows always are, so the text shows here when no option is left (1.1.0). The element stays mounted, as Base UI
 * asks of its polite live region.
 */
function EmptyWithActions({ text }: { text: ReactNode }) {
  const filtered = BaseCombobox.useFilteredItems() as readonly (
    ComboboxOption | OptionGroup
  )[]
  const noOption = flatRows(filtered).every(isActionRow)
  return (
    <BaseCombobox.Empty
      className={EMPTY_ROW}
      render={(props) => <div {...props}>{noOption ? text : null}</div>}
    />
  )
}

/**
 * Multi-select keeps its list open after a pick, as the Atlas source does (ui-primitives `useMultiSelect`: Enter / click
 * add the item and the list stays open). Base UI 1.9 closes the popup when the pick happened while filtering (input
 * outside the popup) and clears the query; the next ArrowDown then reopened the list on the item just picked, so a
 * keyboard user's next Enter removed it again (WP02, browser-verified with the 10k probe under load). Escape, an outside
 * press and focus leaving still close it. The typed filter stays, so several matches can be picked in a row.
 */
function keepOpenAfterPick(
  open: boolean,
  details: BaseCombobox.Root.ChangeEventDetails
) {
  if (!open && details.reason === "item-press") details.cancel()
}

/**
 * Keeps the page exposed to assistive technology while the list is open (1.1.0, ruling M-39 (4)).
 *
 * With the input outside the popup, Base UI 1.9's focus manager marks every element outside the input and the popup
 * `aria-hidden="true"` while the list is open (`FloatingFocusManager`, `ariaHidden: modal ||
 * isUntrappedTypeableCombobox`), but does not make it inert. Tab still leaves the input for the next control (the APG
 * combobox, which is not modal), so that control, and every other one on the page, was reachable while hidden (axe
 * `aria-hidden-focus`), and the buttons beside the field had no role for assistive technology. The kit `Select` never
 * hides the page; the search box now behaves the same.
 *
 * While `open`, an `aria-hidden="true"` that appears on an element Base UI hides for this list is taken away again,
 * back to what the element had. Base UI keeps exposed the input, the popup and every `aria-live` region, with their
 * ancestors, and hides the other children of those ancestors; the same rule finds them here, so the controls beside a
 * live region (the kit `ListPagination`, the DataTable row count) are exposed too (ruling M-43 (2)). What was hidden
 * before the list opened stays hidden: a modal Dialog's page behind it keeps its `aria-hidden`, which Base UI does not
 * set again. While the input itself sits under an `aria-hidden="true"` ancestor it does nothing, so the marks of a modal
 * opened over the open list stay: that modal hides the app root that holds the input, whether it sets `aria-modal` or
 * not (rulings M-43 (3) and M-45 (1)). A modal nested in the one that holds the field does not hide its own content, so
 * a search box inside it keeps its neighbours exposed. Started in a layout effect, so it is listening
 * before Base UI's own (passive) effect marks the page, and stopped in the layout cleanup of the commit that closes the
 * list, before another overlay (the Add New dialog) marks the page for itself.
 */
function useKeepPageExposed(
  open: boolean,
  inputRef: RefObject<HTMLInputElement | null>,
  popupRef: RefObject<HTMLDivElement | null>
) {
  useLayoutEffect(() => {
    if (!open) return undefined
    const input = inputRef.current
    if (input === null) return undefined
    const doc = input.ownerDocument
    const holdsList = (el: Element) => {
      const popup = popupRef.current
      return (
        el.contains(input) ||
        (popup !== null && el.contains(popup)) ||
        el.matches("[aria-live]") ||
        el.querySelector("[aria-live]") !== null
      )
    }
    const observer = new MutationObserver((records) => {
      if (input.closest('[aria-hidden="true"]') !== null) return
      for (const record of records) {
        const el = record.target
        if (!(el instanceof Element)) continue
        if (record.oldValue !== null && record.oldValue !== "false") continue
        if (el.getAttribute("aria-hidden") !== "true") continue
        const parent = el.parentElement
        if (parent === null || holdsList(el) || !holdsList(parent)) continue
        if (record.oldValue === null) el.removeAttribute("aria-hidden")
        else el.setAttribute("aria-hidden", record.oldValue)
      }
    })
    observer.observe(doc.body, {
      subtree: true,
      attributes: true,
      attributeFilter: ["aria-hidden"],
      attributeOldValue: true,
    })
    return () => observer.disconnect()
  }, [open, inputRef, popupRef])
}

/**
 * Searchable select (single) or multi-select with chips (multiple), on Base UI Combobox.
 *
 * Known upstream defect (WP17-F1, see KNOWN-ISSUES.md): Base UI 1.9.0 retains DOM nodes and listeners per rendered option
 * after every open/close cycle (reproduced without this wrapper). `maxResults` bounds the rendered options and so the growth.
 */
export function Combobox(props: ComboboxProps) {
  const {
    options,
    label,
    placeholder = "Search…",
    disabled,
    className,
    "aria-label": ariaLabel,
    "aria-describedby": ariaDescribedBy,
    maxResults = 100,
    invalid,
    required,
    name,
    busy,
    onInputValueChange,
    filterLocally = true,
    status,
    statusMessage,
    onRetry,
    hasMore,
    onLoadMore,
    selectedOptions,
    open,
    onOpenChange,
    footer,
    listActions,
    actions,
    variant,
    fit,
    searchIcon,
  } = props
  const filterLook = variant === "filter"
  const frame = filterLook ? FIELD_FILTER : fit ? FIELD_FIT : FIELD
  const inputText = filterLook ? FIELD_FILTER_TEXT : FIELD_TEXT
  const variantAttr = variant ? { "data-variant": variant } : {}
  const searchMark = searchIcon ? (
    <Search
      data-slot="combobox-search-icon"
      aria-hidden="true"
      className="text-fg-subtle size-4 shrink-0"
    />
  ) : null
  const labelId = useId()
  const inputId = useId()
  // Derived from `inputId`, not a hook of its own: an added `useId` would shift the ids Base UI generates after it.
  const titleId = `${inputId}-title`
  const byValue = useMemo(
    () =>
      new Map(
        [...(selectedOptions ?? []), ...options].map((o) => [o.value, o])
      ),
    [options, selectedOptions]
  )
  // D-40 (3.0.1): the held option a single box hands Base UI keeps its identity while its id, label and title are the
  // same. Base UI 1.9 puts the chosen option's label back into the input whenever the value it is given changes by
  // reference (`useValueChanged` compares with `!==`; `isItemEqualToValue` is not asked), so with options built on
  // every render (the Dropdown's rows, choices read from a query) every typed key was undone at once.
  const heldId =
    !props.multiple && typeof props.value === "string" ? props.value : null
  const heldOption = heldId === null ? undefined : byValue.get(heldId)
  const heldLabel = heldOption?.label
  const heldTitle = heldOption?.title
  const held = useMemo(
    () => (heldId === null ? null : (byValue.get(heldId) ?? null)),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- by design: a new `byValue` alone keeps the same option
    [heldId, heldLabel, heldTitle]
  )
  // D-40 follow-up (3.0.1): a person who empties a single box searches in an empty box. Base UI sets the value to
  // `null` then; a caller with a choice that stands for nothing (a "No one" choice, `DataChoiceField`'s `noneLabel`)
  // answers with that choice, and Base UI would write its label into the box the person just emptied, so the typing
  // went after it. Until the edit ends (a pick, the list closing, the box left), Base UI is handed the `null` it chose
  // whenever the caller answered the clear with another value; then the held value comes back and Base UI shows its
  // label. `from` is the value held when the box was emptied: a caller that keeps it is handed it as before.
  const [clearedFrom, setClearedFrom] = useState<{
    from: string | null | undefined
  } | null>(null)
  const answeredClear =
    clearedFrom !== null &&
    !props.multiple &&
    props.value !== undefined &&
    props.value !== clearedFrom.from
  const [query, setQuery] = useState("")
  const { contains } = BaseCombobox.useFilter()
  const searchesKeywords = options.some((o) => o.keywords?.length)
  const matches = useMemo(
    () =>
      searchesKeywords
        ? (o: ComboboxOption, q: string) =>
            contains(o.label, q) ||
            (o.keywords ?? []).some((word) => contains(word, q))
        : (o: ComboboxOption, q: string) => contains(o.label, q),
    [searchesKeywords, contains]
  )
  // A paging source is not bounded: Base UI renders only `limit` matches, so the keyboard could never reach the last
  // loaded option past it and ask for the next page.
  const bounded = options.length > maxResults && onLoadMore === undefined
  // Total matches for the status line, with Base UI's own matcher (Base UI stops filtering at the limit).
  const total = useMemo(() => {
    const q = query.trim()
    if (!bounded) return 0
    if (!q) return options.length
    let n = 0
    for (const o of options) if (matches(o, q)) n++
    return n
  }, [bounded, query, options, matches])
  // Action rows (1.1.0, owner 2026-12-11): Base UI items after the options, with values no option has. They are kept by
  // every filter and never become the value (`pickedAction` below). Their label for Base UI's matching starts with a
  // character no key types; the row shows the action's own label. Autofill that finds no option by value matches the
  // rows' rendered text, so it can reach a row: `pickedAction` cancels that change and runs nothing (review HIGH-1,
  // L-3).
  const actionRows = useMemo(() => listActions ?? [], [listActions])
  const actionItems = useMemo<ComboboxOption[]>(
    () =>
      actionRows.map((action, index) => ({
        value: listActionValue(index),
        label: listActionMatchLabel(action),
      })),
    [actionRows]
  )
  const withActions = actionItems.length > 0
  // Base UI's `limit` would cut the action rows after the first `maxResults` rows, so a bounded list with action rows
  // is cut here instead: the first `maxResults` options the text matches, then the rows. Base UI then filters nothing
  // more. Like Base UI, all options are shown while the text is still the chosen option's label as the list opened
  // with it; once the person types after opening, the text filters, also when it is that label again (review L2).
  const windowed = bounded && withActions
  const [typedSinceOpen, setTypedSinceOpen] = useState(false)
  const chosenLabel =
    !props.multiple && typeof props.value === "string"
      ? (byValue.get(props.value)?.label ?? "")
      : ""
  const shown = useMemo(() => {
    if (!windowed) return options
    const q = query.trim()
    const all =
      !filterLocally ||
      q === "" ||
      (!typedSinceOpen &&
        chosenLabel.length === q.length &&
        contains(chosenLabel, q))
    const out: ComboboxOption[] = []
    for (const o of options) {
      if (out.length >= maxResults) break
      if (all || matches(o, q)) out.push(o)
    }
    return out
  }, [
    windowed,
    options,
    query,
    filterLocally,
    typedSinceOpen,
    chosenLabel,
    contains,
    matches,
    maxResults,
  ])
  const bounding = {
    ...(bounded && !windowed ? { limit: maxResults } : {}),
    onInputValueChange: (
      v: string,
      details: BaseCombobox.Root.ChangeEventDetails
    ) => {
      setQuery(v)
      if (details.reason === "input-change") setTypedSinceOpen(true)
      onInputValueChange?.(v, { reason: details.reason })
    },
  }
  // Base UI's own matcher stays in charge unless the options carry keywords or were filtered already (a server search).
  // With action rows a matcher of the kit's keeps them (Base UI's would test their labels against the text).
  const filtering =
    !filterLocally || windowed
      ? { filter: null }
      : withActions
        ? {
            filter: (item: ComboboxOption, q: string) =>
              isActionRow(item) || matches(item, q),
          }
        : searchesKeywords
          ? { filter: (item: ComboboxOption, q: string) => matches(item, q) }
          : {}
  const grouped = options.some((o) => o.group)
  const sections = grouped ? groupOptions(shown) : null
  const optionItems: (ComboboxOption | OptionGroup)[] = sections
    ? sections.map((section) => ({
        value: section.label ?? "",
        items: section.options,
      }))
    : shown
  const items = !withActions
    ? optionItems
    : sections
      ? [...optionItems, { value: ACTION_GROUP, items: actionItems }]
      : [...optionItems, ...actionItems]
  // Keyboard paging (1.1.0): the popup's Load more button cannot be reached by Tab (focus stays in the input and Tab
  // leaves the widget), so the keyboard highlight reaching the last loaded option asks for the next page.
  const lastOption = sections
    ? sections.flatMap((section) => section.options).at(-1)
    : options.at(-1)
  const paging =
    hasMore && onLoadMore
      ? {
          onItemHighlighted: (
            item: ComboboxOption | undefined,
            details: BaseCombobox.Root.HighlightEventDetails
          ) => {
            if (
              details.reason === "keyboard" &&
              item !== undefined &&
              item.value === lastOption?.value &&
              status !== "loading"
            )
              onLoadMore()
          },
        }
      : {}
  const indented = options.some((o) => o.depth !== undefined)
  const openControl = open !== undefined ? { open } : {}
  // Whether the list is open: the caller's `open`, else what Base UI last reported (1.1.0, M-39 (4)).
  const [reportedOpen, setReportedOpen] = useState(false)
  const popupRef = useRef<HTMLDivElement | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)
  // The whole field frame (single: the box around icon, input and arrow; multiple: the chips): the list is positioned
  // against it, so it is as wide as the field (`--anchor-width`), not only the text box (1.1.0, folded in before
  // release; owner 2026-12-11).
  const frameRef = useRef<HTMLDivElement | null>(null)
  const keyboardClose = useRef(false)
  useKeepPageExposed(open ?? reportedOpen, inputRef, popupRef)
  const notifyOpen = (
    next: boolean,
    details: BaseCombobox.Root.ChangeEventDetails
  ) => {
    if (props.multiple) keepOpenAfterPick(next, details)
    if (!details.isCanceled) {
      // The list closing ends the edit of an emptied box (D-40 follow-up), except the close the emptying itself asks for.
      if (!next && details.reason !== "input-clear") setClearedFrom(null)
      if (!next) keyboardClose.current = closedByKeyboard(details.event)
      // A list opened by typing keeps the typed text as typed; any other open starts from the box as it stands (L2).
      if (next && details.reason !== "input-change") setTypedSinceOpen(false)
      setReportedOpen(next)
      onOpenChange?.(next)
    }
  }
  // Also reset when a close has ended, as Base UI resets its own query flag then: with the caller's `open`, an open the
  // caller makes is never reported above (review L-2).
  const notifyOpenComplete = (next: boolean) => {
    if (!next) setTypedSinceOpen(false)
  }
  const rootActions = useRef<BaseCombobox.Root.Actions | null>(null)
  /**
   * An action row in Base UI's change: the change is always cancelled, so the value, the chips and the text stay. Only
   * a pressed row (Enter or a click, Base UI's `item-press`) runs its action and closes the list; autofill or any other
   * path runs nothing (review HIGH-1). True when the change was an action row's.
   */
  const pickedAction = (
    picked: ComboboxOption | undefined,
    details: BaseCombobox.Root.ChangeEventDetails
  ) => {
    if (picked === undefined) return false
    if (!cancelListAction(actionRows, picked.value, details)) return false
    if (details.reason === "item-press") rootActions.current?.close()
    return true
  }
  const actionsProps = withActions ? { actionsRef: rootActions } : {}
  const field = {
    ...(name ? { name } : {}),
    ...(required ? { required: true } : {}),
  }
  const listName = label
    ? { "aria-labelledby": labelId }
    : ariaLabel
      ? { "aria-label": ariaLabel }
      : {}
  const inputAria = (title: string | undefined) => {
    const describedBy =
      [ariaDescribedBy, title ? titleId : undefined]
        .filter(Boolean)
        .join(" ") || undefined
    return {
      ...(invalid ? { "aria-invalid": true } : {}),
      ...(busy ? { "aria-busy": true } : {}),
      ...(describedBy ? { "aria-describedby": describedBy } : {}),
      ...(title ? { title } : {}),
    }
  }

  const renderItem = (item: ComboboxOption) => (
    <BaseCombobox.Item
      key={item.value}
      value={item}
      {...(item.disabled ? { disabled: true } : {})}
      style={optionIndentStyle(item.depth, indented)}
      className={cn(ITEM, item.description && "flex-wrap")}
    >
      <BaseCombobox.ItemIndicator className="text-accent-text w-4">
        <Check className="size-4" />
      </BaseCombobox.ItemIndicator>
      <span className="truncate">{item.label}</span>
      {item.description || item.archived ? (
        <OptionExtras description={item.description} archived={item.archived} />
      ) : null}
    </BaseCombobox.Item>
  )
  const renderGroup = (group: OptionGroup) => (
    <BaseCombobox.Group key={`group:${group.value}`} items={group.items}>
      {group.value ? (
        <BaseCombobox.GroupLabel className={optionGroupLabelClass}>
          {group.value}
        </BaseCombobox.GroupLabel>
      ) : null}
      <BaseCombobox.Collection>{renderItem}</BaseCombobox.Collection>
    </BaseCombobox.Group>
  )
  const renderAction = (item: ComboboxOption) => {
    const action = actionRows[listActionIndex(item.value)]
    return action === undefined ? null : (
      <BaseCombobox.Item
        key={item.value}
        value={item}
        data-slot="list-action"
        className={listActionRowClass}
      >
        <ListActionContent action={action} />
      </BaseCombobox.Item>
    )
  }
  const emptyText = status
    ? null
    : hasMore && onLoadMore
      ? NONE_FOUND_YET
      : "No matches"

  const list = (
    <BaseCombobox.Portal>
      <BaseCombobox.Positioner
        anchor={frameRef}
        sideOffset={6}
        className="z-popover outline-none"
      >
        <BaseCombobox.Popup
          ref={popupRef}
          // Hidden from roles, pointer and focus while closed, also through the close animation (M-48).
          render={(popupProps, state) => (
            <ListPopupElement
              {...popupProps}
              open={state.open}
              popupRef={popupRef}
              focusTarget={inputRef}
              keyboardClose={keyboardClose}
            />
          )}
          data-slot="combobox-popup"
          className={POPUP}
          {...(withActions
            ? { style: listActionsScrollPadding(actionItems.length) }
            : {})}
        >
          {withActions ? (
            <EmptyWithActions text={emptyText} />
          ) : (
            <BaseCombobox.Empty className={EMPTY_ROW}>
              {emptyText}
            </BaseCombobox.Empty>
          )}
          {/* Named by the field (1.1.0, M-39 (4)): during the close animation the input no longer controls the list. */}
          <BaseCombobox.List {...listName}>
            {withActions ? (
              <RowsWithActions
                renderOption={renderItem}
                renderGroup={grouped ? renderGroup : null}
                renderAction={renderAction}
              />
            ) : grouped ? (
              renderGroup
            ) : (
              renderItem
            )}
          </BaseCombobox.List>
          <BaseCombobox.Status
            data-slot="combobox-status"
            className={cn(
              "text-fg-muted px-2 text-xs empty:hidden [&:not(:empty)]:py-1.5",
              status === "error" && "text-danger-text"
            )}
          >
            {status
              ? (statusMessage ?? STATUS_TEXT[status])
              : bounded && total > maxResults
                ? `Showing ${maxResults} of ${total} matches. Type to narrow the list.`
                : null}
          </BaseCombobox.Status>
          {status === "error" && onRetry ? (
            <Button
              variant="ghost"
              size="sm"
              className="mx-2 mb-1"
              onClick={onRetry}
            >
              Retry
            </Button>
          ) : null}
          {hasMore && onLoadMore ? (
            // Stays while its page loads (busy), and a press keeps focus in the input (no focus lost to the page).
            <Button
              variant="ghost"
              size="sm"
              fullWidth
              {...(status === "loading"
                ? { "aria-busy": true, "aria-disabled": true }
                : {})}
              onMouseDown={(event) => event.preventDefault()}
              onClick={status === "loading" ? undefined : onLoadMore}
            >
              Load more
            </Button>
          ) : null}
          {footer ? (
            <div
              data-slot="combobox-footer"
              // The action rows hold the bottom of the list while it scrolls; the footer then follows them.
              className={
                withActions
                  ? "mt-1 flex flex-col gap-0.5 border-t border-border pt-1"
                  : "bg-overlay sticky bottom-0 mt-1 flex flex-col gap-0.5 border-t border-border pt-1"
              }
            >
              {footer}
            </div>
          ) : null}
        </BaseCombobox.Popup>
      </BaseCombobox.Positioner>
    </BaseCombobox.Portal>
  )

  const labelEl = label ? (
    <label
      id={labelId}
      htmlFor={inputId}
      className="font-control text-fg text-sm leading-[var(--sf-field-label-leading,calc(1.25/0.875))]"
    >
      {label}
    </label>
  ) : null

  if (props.multiple) {
    const selected =
      props.value === undefined
        ? undefined
        : props.value
            .map((v) => byValue.get(v))
            .filter((o): o is ComboboxOption => Boolean(o))
    const titled = (selected ?? []).filter((o) => o.title)
    const chips = (
      <BaseCombobox.Chips
        ref={frameRef}
        data-slot="combobox-chips"
        {...variantAttr}
        className={cn(frame, invalid && FIELD_INVALID)}
      >
        {searchMark}
        <BaseCombobox.Value>
          {(value: ComboboxOption[]) => (
            <>
              {value.map((o) => (
                <BaseCombobox.Chip
                  key={o.value}
                  className={CHIP}
                  {...(o.title
                    ? {
                        title: o.title,
                        "aria-describedby": `${titleId}-${o.value}`,
                      }
                    : {})}
                >
                  {o.label}
                  <BaseCombobox.ChipRemove
                    aria-label={`Remove ${o.label}`}
                    className={CHIP_REMOVE}
                  >
                    <X className="size-3" />
                  </BaseCombobox.ChipRemove>
                </BaseCombobox.Chip>
              ))}
              <BaseCombobox.Input
                ref={inputRef}
                id={inputId}
                aria-labelledby={label ? labelId : undefined}
                aria-label={label ? undefined : ariaLabel}
                placeholder={value.length > 0 ? "" : placeholder}
                {...inputAria(undefined)}
                className={cn(
                  "text-fg placeholder:text-fg-subtle h-6 min-w-16 flex-1 bg-transparent outline-none",
                  inputText
                )}
              />
            </>
          )}
        </BaseCombobox.Value>
      </BaseCombobox.Chips>
    )
    return (
      <BaseCombobox.Root
        items={items}
        multiple
        value={selected}
        onValueChange={(next, details) => {
          const picked = next as ComboboxOption[]
          if (pickedAction(picked.find(isActionRow), details)) return
          props.onValueChange?.(picked.map((o) => o.value))
        }}
        {...actionsProps}
        {...openControl}
        onOpenChange={notifyOpen}
        onOpenChangeComplete={notifyOpenComplete}
        {...bounding}
        {...filtering}
        {...paging}
        {...field}
        itemToStringLabel={(o: ComboboxOption) => o.label}
        isItemEqualToValue={(a: ComboboxOption, b: ComboboxOption) =>
          a.value === b.value
        }
        disabled={disabled}
      >
        <div
          className={cn(
            "flex flex-col gap-[var(--sf-field-gap,calc(var(--spacing)*1.5))]",
            className
          )}
        >
          {labelEl}
          {/* Drawn whenever `actions` is passed, also as `null`: actions that come and go never remount the chips. */}
          {actions !== undefined ? (
            <div data-slot="combobox-row" className="flex items-center gap-1">
              {chips}
              {actions}
            </div>
          ) : (
            chips
          )}
          {/* Each chosen option's full name, read as its chip's description (hidden: it is not read twice). */}
          {titled.map((o) => (
            <span key={o.value} id={`${titleId}-${o.value}`} hidden>
              {o.title}
            </span>
          ))}
        </div>
        {list}
      </BaseCombobox.Root>
    )
  }

  // the held option of the same identity while it is the same option (D-40, above); `null` while the caller's answer to
  // an emptied box would refill it (D-40 follow-up, above)
  const single =
    props.value === undefined
      ? undefined
      : props.value === null || answeredClear
        ? null
        : held
  const singleTitle = single?.title
  return (
    <BaseCombobox.Root
      items={items}
      value={single}
      onValueChange={(next, details) => {
        const picked = next as ComboboxOption | null
        if (pickedAction(picked ?? undefined, details)) return
        // Emptying the box starts an edit (D-40 follow-up); any other change ends it.
        setClearedFrom(
          picked === null && details.reason === "input-clear"
            ? { from: props.value }
            : null
        )
        props.onValueChange?.(picked ? picked.value : null)
      }}
      {...actionsProps}
      {...openControl}
      onOpenChange={notifyOpen}
      onOpenChangeComplete={notifyOpenComplete}
      {...bounding}
      {...filtering}
      {...paging}
      {...field}
      itemToStringLabel={(o: ComboboxOption) => o.label}
      isItemEqualToValue={(a: ComboboxOption, b: ComboboxOption) =>
        a.value === b.value
      }
      disabled={disabled}
    >
      <div
        className={cn(
          "flex flex-col gap-[var(--sf-field-gap,calc(var(--spacing)*1.5))]",
          className
        )}
      >
        {labelEl}
        <div
          ref={frameRef}
          {...variantAttr}
          className={cn(frame, "flex-nowrap pr-1", invalid && FIELD_INVALID)}
        >
          {searchMark}
          <BaseCombobox.Input
            ref={inputRef}
            data-slot="combobox-input"
            id={inputId}
            aria-labelledby={label ? labelId : undefined}
            aria-label={label ? undefined : ariaLabel}
            placeholder={placeholder}
            // Leaving the box ends the edit of an emptied box (D-40 follow-up), also when the list was not open.
            onBlur={() => setClearedFrom(null)}
            {...inputAria(singleTitle)}
            className={cn(
              "text-fg placeholder:text-fg-subtle h-7 min-w-0 flex-1 bg-transparent px-1 outline-none",
              inputText
            )}
          />
          {actions}
          <BaseCombobox.Trigger
            aria-label="Show options"
            className="rounded-control text-fg-subtle hover:bg-surface-2 inline-flex size-7 items-center justify-center"
          >
            <ChevronsUpDown className="size-4" />
          </BaseCombobox.Trigger>
        </div>
        {/* The chosen option's full name, read as the input's description (hidden: it is not read twice). */}
        {singleTitle ? (
          <span id={titleId} hidden>
            {singleTitle}
          </span>
        ) : null}
      </div>
      {list}
    </BaseCombobox.Root>
  )
}
