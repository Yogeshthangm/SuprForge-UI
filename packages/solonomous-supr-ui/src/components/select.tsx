"use client"

import { Select as BaseSelect } from "@base-ui/react/select"
import { Check, ChevronDown, ChevronsUpDown } from "lucide-react"
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type CSSProperties,
  type FocusEventHandler,
  type ReactNode,
  type RefObject,
} from "react"

import { cn } from "../lib/cn"
import { Badge } from "./badge"
import type { ControlSize } from "./input"
import { popupItemClass, popupSurface, tabbablesIn } from "./overlay-shared"

export interface SelectOption {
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
  /**
   * Hierarchy depth, 0 for a root (1.1.0). When any option has one, every row sets `--sf-dropdown-depth` to
   * `min(depth, 6)` (0 without one) and is indented by `--sf-dropdown-indent` (default 16 px) per level.
   */
  depth?: number
  /**
   * The option's full name, such as a category's path (1.1.0): the trigger's `title` while chosen, which is also its
   * accessible description unless `aria-describedby` names another element.
   */
  title?: string
}

export interface SelectProps {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  options: SelectOption[]
  label?: string
  placeholder?: string
  disabled?: boolean
  name?: string
  /** Marks the trigger required (`aria-required`; a form's native validation also sees it). */
  required?: boolean
  className?: string
  "aria-label"?: string
  /** Ids of elements that describe the trigger (an error message), besides the chosen option's `title` (1.1.0). */
  "aria-describedby"?: string
  /** "filter" is the list-filter trigger (h-10, control radius, surface fill, 13 px text); default is the form field. */
  variant?: "field" | "filter"
  /** Field trigger height and text: xs 28 px, sm 36, md 40, lg 44 (ignored by "filter", which is fixed). */
  controlSize?: ControlSize
  /** Agent-filled value: data-prefilled="true" and the optional --sf-accent-wash fill. */
  prefilled?: boolean
  /** The trigger fits its content instead of filling the width (filter toolbars). */
  fit?: boolean
  /** Marks the value invalid: `aria-invalid` on the trigger and the danger border (--sf-danger-border, as Input). */
  invalid?: boolean
  /** `aria-busy="true"` on the trigger: its options or its value are being loaded or checked (1.1.0). */
  busy?: boolean
  /** Controlled open state of the popup (1.1.0). */
  open?: boolean
  /** Called when the popup opens or closes (1.1.0). */
  onOpenChange?: (open: boolean) => void
  /**
   * Content after the option list, inside the popup and outside the `listbox` (1.1.0): status rows, Retry, Load more.
   * It stays at the bottom while the options scroll, unless `listActions` are given (they stay there instead).
   */
  footer?: ReactNode
  /**
   * Action rows at the end of the open list (2.0.0, owner 2026-12-11): "+ Add New <singular>", "Manage <plural>…".
   * Each is a `role="option"` row named by its `label`, after the options, below a separator, drawn as an action
   * (accent text, its `icon`) and kept in view at the bottom of the list while the options scroll. The arrow keys reach
   * it as an option; Enter or Space on the highlighted row, or a click, runs `onSelect` and closes the list, and the
   * value never changes.
   */
  listActions?: readonly ListAction[]
  /**
   * Controls beside the trigger, outside it and outside the popup (1.1.0): a clear button. Pass `null` while there is
   * none: the trigger then keeps its place in the same row and is never mounted again (1.1.0, M-11). The open list is
   * not modal unless `modal` is given (2.0.0), so that control can be pressed with the list open (M-44 (3)).
   */
  actions?: ReactNode
  /**
   * Whether the open list is modal (2.0.0, M-39/4-2): Base UI's `Select.Root` `modal`, whose open list draws a backdrop
   * over the whole window but the trigger and locks the page's scroll, so a press beside the trigger only closes the
   * list. Left out or `false`: not modal, as the kit `Combobox`; the page scrolls, and a press outside closes the list
   * and also reaches what is under it. Before 2.0.0 a list was modal unless `actions` drew a control.
   */
  modal?: boolean
  /** The trigger's id (2.0.0, review K L4): a field built on the Select can be named and found by it. */
  id?: string
  /** Runs when focus leaves the trigger (2.0.0, review K L4). */
  onBlur?: FocusEventHandler<HTMLElement>
  /**
   * `data-*` attributes, drawn on the trigger (2.0.0, review K L4). The kit's own (`data-slot`, `data-variant`,
   * `data-prefilled`) win.
   */
  [dataAttribute: `data-${string}`]: string | number | boolean | undefined
}

/** The `data-*` attributes among a component's props. */
function dataAttributesOf(props: object): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(props))
    if (key.startsWith("data-")) out[key] = value
  return out
}

/**
 * Kit-internal, not exported from the package (1.1.0): the props of `SelectView`, whose controlled `value` may also be
 * `null`, nothing chosen with the placeholder showing. `Select` keeps `value?: string`, so current callers and their
 * types are unchanged (DS-26).
 */
export interface SelectViewProps extends Omit<SelectProps, "value"> {
  value?: string | null
}

const TRIGGER_SIZE: Record<ControlSize, string> = {
  xs: "h-7 rounded-control px-2 text-[13px]",
  sm: "h-8 rounded-control px-2 text-[13px]",
  md: "h-10 rounded-control px-3 text-[14px]",
  lg: "h-11 rounded-control px-3 text-[14px]",
}

/** Most levels of indent a hierarchical option gets (DS-81); deeper options stay at this indent. */
export const OPTION_MAX_INDENT = 6

/**
 * Kit-internal (shared with combobox.tsx, not in the barrels): the inline style of an option row when the list is
 * indented, `undefined` otherwise (DS-81: `--sf-dropdown-depth` = min(depth, 6), padding from `--sf-dropdown-indent`).
 */
export function optionIndentStyle(
  depth: number | undefined,
  indented: boolean
): CSSProperties | undefined {
  if (!indented) return undefined
  const level = Math.max(0, Math.min(depth ?? 0, OPTION_MAX_INDENT))
  return {
    ["--sf-dropdown-depth" as string]: String(level),
    paddingInlineStart:
      "calc(var(--sf-dropdown-indent, 16px) * var(--sf-dropdown-depth))",
  }
}

/** Kit-internal: options split by `group`, each group at its first appearance; ungrouped options have `label` null. */
export function groupOptions<T extends { group?: string }>(
  options: readonly T[]
): { label: string | null; options: T[] }[] {
  const sections: { label: string | null; options: T[] }[] = []
  const byLabel = new Map<
    string | null,
    { label: string | null; options: T[] }
  >()
  for (const option of options) {
    const label = option.group ?? null
    let section = byLabel.get(label)
    if (!section) {
      section = { label, options: [] }
      byLabel.set(label, section)
      sections.push(section)
    }
    section.options.push(option)
  }
  return sections
}

/** Kit-internal: the class of a group heading inside a popup list. */
export const optionGroupLabelClass =
  "text-fg-muted px-2 pt-2 pb-1 text-xs font-medium select-none"

/**
 * An action row at the end of an open list (Select 2.0.0, Combobox 1.1.0; owner 2026-12-11, Add New inside the
 * dropdown): "+ Add New <singular>", "Manage <plural>…", in the "creatable" pattern of react-select and MUI Autocomplete.
 */
export interface ListAction {
  /** The row's whole visible text, also its accessible name. */
  label: string
  /** A leading icon (the kit Dropdown gives Add New the plus), drawn `aria-hidden`. */
  icon?: ReactNode
  /**
   * Runs when the row is pressed: Enter on the highlighted row (on the plain list Space too; in the search box Space
   * types), or a click. Never on typeahead or browser autofill. The list closes; no value is chosen.
   */
  onSelect: () => void
}

/**
 * Kit-internal (shared with combobox.tsx): the box around the action rows inside the `listbox`, after the options. A
 * separator line above, and sticky at the bottom of the scrolling popup, so the actions stay in view.
 */
export const listActionsClass =
  "bg-overlay sticky bottom-0 mt-1 flex flex-col gap-0.5 border-t border-border pt-1"

/**
 * Kit-internal: an action row. `popupItemClass` with the accent text in place of `text-fg` (the kit's `cn` does not
 * merge classes, so the two are never written together).
 */
export const listActionRowClass =
  "flex min-h-control-sm w-full cursor-default select-none items-center gap-2 rounded-control px-2 py-1.5 text-sm font-medium text-accent-text outline-none data-[highlighted]:bg-accent-soft data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0"

/** Kit-internal: the content of an action row, its icon (`aria-hidden`) then its label. */
export function ListActionContent({ action }: { action: ListAction }) {
  return (
    <>
      {action.icon ? (
        <span aria-hidden="true" className="inline-flex">
          {action.icon}
        </span>
      ) : null}
      <span className="truncate">{action.label}</span>
    </>
  )
}

/**
 * Kit-internal: the popup's `scroll-padding-bottom` while action rows are drawn, so an option the keyboard highlights
 * is scrolled into view above the sticky rows, never under them. One row per action, plus the separator.
 */
export function listActionsScrollPadding(count: number): CSSProperties {
  return {
    scrollPaddingBottom: `calc(${count} * var(--sf-control-h-sm, 2rem) + ${count} * 0.125rem + 0.5rem + 1px)`,
  }
}

const LIST_ACTION_VALUE = "\u0000sf-list-action:"
/** Kit-internal: the value of the `index`-th action row, never an option's value and never reported. */
export function listActionValue(index: number): string {
  return `${LIST_ACTION_VALUE}${index}`
}
/** Kit-internal: the index of the action whose row has this value, or -1 when the value is an option's. */
export function listActionIndex(value: unknown): number {
  if (typeof value !== "string" || !value.startsWith(LIST_ACTION_VALUE))
    return -1
  return Number(value.slice(LIST_ACTION_VALUE.length))
}

/**
 * Kit-internal: the label an action row registers with Base UI for typeahead and autofill matching. It starts with a
 * character no key types, so no typed text ever matches a row, and on the plain list no autofilled text either (review
 * HIGH-1: Base UI 1.9 mounts the plain list's items, hidden, once the trigger has focus, and typeahead on the closed
 * trigger commits its match). The search box's autofill also matches the rows' rendered text, so it can reach a row;
 * `cancelListAction` cancels that change and runs nothing (review L-3).
 * The row's accessible name still comes from its visible content.
 */
export function listActionMatchLabel(action: ListAction): string {
  return `\u0000${action.label}`
}

/**
 * Kit-internal: Base UI's change to an action row's value is always cancelled, so a row never becomes the value. The
 * action runs only when the row was pressed (Enter on the highlighted row, Space on the plain list's, or a click: Base
 * UI's reason `item-press`), never on typeahead, autofill or any other path (review HIGH-1). Returns true when `value`
 * is an action row's.
 */
export function cancelListAction(
  actions: readonly ListAction[],
  value: unknown,
  details: { reason: string; cancel: () => void }
): boolean {
  const action = actions[listActionIndex(value)]
  if (action === undefined) return false
  details.cancel()
  if (details.reason === "item-press") action.onSelect()
  return true
}

/** Kit-internal: the description line and the "Archived" badge after an option's label. */
export function OptionExtras({
  description,
  archived,
}: {
  description?: string | undefined
  archived?: boolean | undefined
}) {
  return (
    <>
      {archived ? (
        <Badge tone="muted" className="shrink-0">
          Archived
        </Badge>
      ) : null}
      {description ? (
        <span
          data-slot="option-description"
          className="text-fg-muted basis-full truncate ps-6 text-xs"
        >
          {description}
        </span>
      ) : null}
    </>
  )
}

export function Select(props: SelectProps) {
  return <SelectView {...props} />
}

/**
 * Takes `aria-hidden` off Base UI's focus guards of a list that is not modal, while it is open (1.1.0, ruling M-44 (3);
 * since 2.0.0 every list not given `modal`, M-39/4-2).
 *
 * An open Select draws four focus guards (`data-base-ui-focus-guard`): two where its portal stands, after the field
 * (`data-type="outside"`), and two around the popup (`data-type="inside"`). Each is `aria-hidden="true"` with
 * `tabindex="0"`, which ARIA says not to do and axe reports (`aria-hidden-focus`). They must stay in the Tab order: Base
 * UI sends Tab and Shift+Tab from the list on through them and finds the next control from the focused guard. Each one
 * moves focus on as soon as it gets it, and is visually hidden and empty, so without `aria-hidden` assistive technology
 * gets nothing to read from it (Base UI drops it itself for VoiceOver). While the list is modal its backdrop covers the
 * window, axe takes the page for one behind a modal and passes them, so a modal list is left as it is. Kept by a
 * `MutationObserver`, as Base UI draws the guards a commit after the list opens.
 */
function useFocusGuardsNotHidden(
  active: boolean,
  fieldRef: RefObject<HTMLDivElement | null>,
  popupRef: RefObject<HTMLDivElement | null>
) {
  useLayoutEffect(() => {
    const field = fieldRef.current
    if (!active || field === null) return undefined
    const GUARD = "[data-base-ui-focus-guard]"
    const settle = () => {
      const guards: Element[] = []
      for (
        let el = field.nextElementSibling;
        el !== null && guards.length < 2;
        el = el.nextElementSibling
      )
        if (el.matches(`${GUARD}[data-type="outside"]`)) guards.push(el)
      const popup = popupRef.current
      if (popup?.parentElement)
        for (const el of Array.from(popup.parentElement.children))
          if (el.matches(`${GUARD}[data-type="inside"]`)) guards.push(el)
      for (const guard of guards)
        if (guard.getAttribute("aria-hidden") === "true")
          guard.removeAttribute("aria-hidden")
    }
    settle()
    const observer = new MutationObserver(settle)
    observer.observe(field.ownerDocument.body, {
      childList: true,
      subtree: true,
    })
    return () => observer.disconnect()
  }, [active, fieldRef, popupRef])
}

/**
 * A Tab during the close animation reaches the control after the trigger (1.1.0, ruling M-47 from M-39/4-4).
 *
 * Escape (or a pick) closes the list, but Base UI leaves focus on its option until the popup unmounts at the end of the
 * close animation, when it returns focus to the trigger. It takes away the two focus guards beside the field at once and
 * keeps the two around the popup until the unmount. A Tab in that window lands on the guard after the popup, whose
 * handler sends focus on to the guard beside the field, which is gone: focus stayed on the guard and fell to the page
 * with it (measured in Chromium on a modal list and a non-modal one). While the list is closing, focus that reaches that
 * guard moves on to the first tabbable after the trigger in document order (`tabbablesIn`: positive `tabindex` is not
 * honoured), leaving out the list's own portal. When the trigger is inside a modal popup (the nearest
 * `[aria-modal="true"]` holding it: the kit Dialog, Sheet, AlertDialog and Drawer) only that popup's tabbables count, and a
 * trigger that is its last wraps to its first, as `containModalTab` does for a Tab inside it (review R34-L1). With no
 * tabbable found, focus goes to the trigger. Base UI's own handler runs first and only turns its return of focus off.
 *
 * Since ruling M-48 focus leaves the closing popup for the trigger as the list closes (`ListPopupElement`), so a Tab in
 * that window starts from the trigger; this handler stays for focus that still reaches that guard.
 */
function useClosingGuardPassesOn(
  active: boolean,
  triggerRef: RefObject<HTMLButtonElement | null>,
  popupRef: RefObject<HTMLDivElement | null>
) {
  useEffect(() => {
    const trigger = triggerRef.current
    if (!active || trigger === null) return undefined
    const doc = trigger.ownerDocument
    const onFocusIn = (event: FocusEvent) => {
      const popup = popupRef.current
      const guard = popup?.nextElementSibling
      if (
        popup == null ||
        guard == null ||
        !popup.hasAttribute("data-closed") ||
        event.target !== guard ||
        !guard.hasAttribute("data-base-ui-focus-guard")
      )
        return
      const list = popup.closest("[data-base-ui-portal]") ?? popup
      const modal = trigger.closest<HTMLElement>('[aria-modal="true"]')
      const candidates = tabbablesIn(modal ?? doc.body).filter(
        (el) => !list.contains(el)
      )
      const next =
        candidates.find(
          (el) =>
            !trigger.contains(el) &&
            (trigger.compareDocumentPosition(el) &
              Node.DOCUMENT_POSITION_FOLLOWING) !==
              0
        ) ?? (modal === null ? undefined : candidates[0])
      ;(next ?? trigger).focus()
    }
    doc.addEventListener("focusin", onFocusIn)
    return () => doc.removeEventListener("focusin", onFocusIn)
  }, [active, triggerRef, popupRef])
}

/**
 * Whether a list was closed from the keyboard, as Base UI tells it apart when it returns focus (a key, or a click with no
 * pointer and no count, which a key on an option makes). Kit-internal (1.1.0, ruling M-48).
 */
export function closedByKeyboard(event: Event | undefined): boolean {
  if (event === undefined) return false
  if (event.type.startsWith("key")) return true
  return (
    event.type === "click" &&
    (event as MouseEvent).detail === 0 &&
    !(event as Partial<PointerEvent>).pointerType
  )
}

/**
 * The element of a list's popup, given to Base UI's `render`: hidden while the list is closed (1.1.0, ruling M-48).
 * Kit-internal; the Select and the Combobox draw their popup with it.
 *
 * Base UI keeps a closed popup drawn until its close animation ends (150 ms). Through that time the popup stayed in the
 * accessibility tree with its options (the one just picked still `aria-selected="true"`), its option kept focus and its
 * buttons took focus, so a list opened at once beside it offered the same options twice. While Base UI's state says
 * closed, the popup is `aria-hidden="true"`, for assistive technology and every role query (Playwright's and Testing
 * Library's read `aria-hidden`, not `inert`), and `inert`, for pointer and focus. Focus still inside it when the list
 * closes moves first to `focusTarget` (the trigger, or the search input), where Base UI returns it at the end of the
 * close: an element that turns inert while it holds focus loses it to the page. That runs in the layout effect of the
 * commit that closes the list, before the browser takes focus from an inert element (Chromium does it in a later task),
 * with `focusVisible` after a close from the keyboard, as Base UI's own return. The focus guards beside the popup are
 * not inside it, so a guard that takes focus during the close still passes it on (ruling M-47). The popup that waits
 * hidden before the list first opens carries the same marks; an open popup carries none.
 */
export function ListPopupElement({
  open,
  popupRef,
  focusTarget,
  keyboardClose,
  ...props
}: ComponentPropsWithRef<"div"> & {
  open: boolean
  popupRef: RefObject<HTMLDivElement | null>
  focusTarget: RefObject<HTMLElement | null>
  keyboardClose: RefObject<boolean>
}) {
  useLayoutEffect(() => {
    const popup = popupRef.current
    if (open || popup === null) return
    if (!popup.contains(popup.ownerDocument.activeElement)) return
    focusTarget.current?.focus({
      preventScroll: true,
      ...(keyboardClose.current ? { focusVisible: true } : {}),
    })
  }, [open, popupRef, focusTarget, keyboardClose])
  return (
    <div {...props} {...(open ? {} : { inert: true, "aria-hidden": true })} />
  )
}

/** Kit-internal (1.1.0): the Select with a controlled empty value (`value={null}`); the Dropdown renders it. */
export function SelectView({
  value,
  defaultValue,
  onValueChange,
  options,
  label,
  placeholder = "Select…",
  disabled,
  name,
  required,
  className,
  "aria-label": ariaLabel,
  "aria-describedby": ariaDescribedBy,
  variant,
  controlSize,
  prefilled,
  fit,
  invalid,
  busy,
  open,
  onOpenChange,
  footer,
  listActions,
  actions,
  modal,
  id,
  onBlur,
  ...rest
}: SelectViewProps) {
  const dataAttributes = dataAttributesOf(rest)
  const filter = variant === "filter"
  // Not modal unless asked (2.0.0, M-39/4-2, decision D-4): Base UI's modal list covers everything but the trigger with
  // its backdrop, so an action beside the trigger could not be pressed while it was open (M-44 (3)), and a plain list
  // behaved unlike the search box. Every plain list now behaves as the search box's list.
  const modalList = modal === true
  const indented = options.some((option) => option.depth !== undefined)
  // Base UI mounts the popup hidden and inert when the trigger takes focus, a frame before it opens. The footer is
  // drawn only from the open until the close animation ends, so its buttons never exist where they cannot be used.
  const [opened, setOpened] = useState(false)
  const footerShown = Boolean(footer) && (opened || open === true)
  const actionRows = listActions ?? []
  const fieldRef = useRef<HTMLDivElement | null>(null)
  const popupRef = useRef<HTMLDivElement | null>(null)
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const keyboardClose = useRef(false)
  useFocusGuardsNotHidden(
    !modalList && (opened || open === true),
    fieldRef,
    popupRef
  )
  useClosingGuardPassesOn(opened || open === true, triggerRef, popupRef)
  // No `useId` here: an added one would shift Base UI's generated ids, which pinned markup tests compare.
  // The chosen option's `title` is the trigger's title (and its description when no `aria-describedby` is given).
  const chosenTitle =
    typeof value === "string"
      ? options.find((option) => option.value === value)?.title
      : undefined

  const item = (option: SelectOption) => (
    <BaseSelect.Item
      key={option.value}
      value={option.value}
      {...(option.disabled ? { disabled: true } : {})}
      style={optionIndentStyle(option.depth, indented)}
      className={cn(
        popupItemClass,
        "data-[selected]:font-medium",
        option.description && "flex-wrap"
      )}
    >
      <BaseSelect.ItemIndicator className="text-accent-text w-4">
        <Check className="size-4" />
      </BaseSelect.ItemIndicator>
      <BaseSelect.ItemText>{option.label}</BaseSelect.ItemText>
      {option.description || option.archived ? (
        <OptionExtras
          description={option.description}
          archived={option.archived}
        />
      ) : null}
    </BaseSelect.Item>
  )

  const trigger = (
    <BaseSelect.Trigger
      {...dataAttributes}
      {...(id ? { id } : {})}
      {...(onBlur ? { onBlur } : {})}
      ref={triggerRef}
      data-slot="select-trigger"
      aria-label={label ? undefined : ariaLabel}
      {...(variant ? { "data-variant": variant } : {})}
      {...(prefilled ? { "data-prefilled": "true" } : {})}
      {...(invalid ? { "aria-invalid": true } : {})}
      {...(busy ? { "aria-busy": true } : {})}
      {...(ariaDescribedBy ? { "aria-describedby": ariaDescribedBy } : {})}
      {...(chosenTitle ? { title: chosenTitle } : {})}
      // P4b-1 hooks (fallbacks = today's classes): the field trigger reads --sf-field-bg and, with the default
      // geometry, --sf-radius-field and --sf-field-shadow (as Input); the filter trigger keeps the surface fill and
      // reads --sf-radius-filter (ui-v1 list filter `rounded-xl`).
      className={cn(
        "border-control inline-flex items-center justify-between gap-2 border",
        filter ? "bg-[var(--sf-field-fill,var(--sf-surface))] shadow-[var(--sf-outline-shadow,0_0_#0000)]" : "bg-[var(--sf-field-bg,var(--sf-field-fill,var(--sf-surface)))]",
        fit || filter ? "w-fit" : "w-full min-w-36",
        filter
          ? "h-10 rounded-[var(--sf-radius-filter,var(--sf-radius-control))] px-3"
          : controlSize
            ? TRIGGER_SIZE[controlSize]
            : "h-field-md rounded-[var(--sf-radius-field,var(--sf-radius-control))] px-3 shadow-[var(--sf-field-shadow,0_0_#0000)]",
        prefilled &&
          "data-[prefilled=true]:border-accent/40 data-[prefilled=true]:bg-[var(--sf-accent-wash,var(--sf-accent-soft))]",
        invalid &&
          "aria-invalid:border-[color:var(--sf-danger-border,var(--sf-danger,currentColor))]",
        // Line height: the optional --sf-select-leading (Atlas `normal`, as ui-v4 `.ui-v4-select__trigger`: in a flex
        // button only the same value paints the text on the same pixels); unset = text-sm's 1.25/0.875, the only
        // value that keeps WebAlly glass pixel-identical.
        filter || controlSize ? "text-fg" : "text-control-size text-fg",
        filter && "text-[13px]",
        "leading-[var(--sf-select-leading,calc(1.25/0.875))]",
        "ease-sf transition-[border-color,box-shadow] duration-(--sf-duration-fast) outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring",
        "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 data-[popup-open]:border-ring"
      )}
    >
      <BaseSelect.Value
        className="data-[placeholder]:text-fg-subtle truncate"
        placeholder={placeholder}
      />
      {/* The chevron is a theme choice: both are drawn and the optional --sf-select-chevron-* tokens pick one by
          `display` (fallback: the up-down chevron; SuprWorks: ui-v1's single ChevronDown). */}
      <BaseSelect.Icon className="text-fg-subtle">
        <ChevronsUpDown
          aria-hidden
          className="[display:var(--sf-select-chevron-up-down,block)] size-4"
        />
        <ChevronDown
          aria-hidden
          className="[display:var(--sf-select-chevron-down,none)] size-4"
        />
      </BaseSelect.Icon>
    </BaseSelect.Trigger>
  )

  return (
    <BaseSelect.Root
      items={options}
      value={value}
      defaultValue={defaultValue}
      onValueChange={(next, details: BaseSelect.Root.ChangeEventDetails) => {
        // An action row is never a value: the change is cancelled, and a pressed row (Enter, Space or a click) runs its
        // action; Base UI then closes the list. Typeahead and autofill never run one (review HIGH-1).
        if (cancelListAction(actionRows, next, details)) return
        if (typeof next === "string") onValueChange?.(next)
      }}
      {...(open !== undefined ? { open } : {})}
      onOpenChange={(
        next: boolean,
        details: BaseSelect.Root.ChangeEventDetails
      ) => {
        if (next) setOpened(true)
        else keyboardClose.current = closedByKeyboard(details.event)
        onOpenChange?.(next)
      }}
      onOpenChangeComplete={(next: boolean) => {
        if (!next) setOpened(false)
      }}
      disabled={disabled}
      name={name}
      required={required}
      modal={modalList}
    >
      {/* Field geometry as Input (A04/A05): h-field-md (Atlas 42 px: one height for every field, as the fidelity report
          recommends; ui-v4's padding-driven trigger is 39 px), text-control-size, label font-control, gap --sf-field-gap. */}
      <div
        ref={fieldRef}
        className={cn(
          "flex flex-col gap-[var(--sf-field-gap,calc(var(--spacing)*1.5))]",
          className
        )}
      >
        {label ? (
          <BaseSelect.Label className="font-control text-fg text-sm leading-[var(--sf-field-label-leading,calc(1.25/0.875))]">
            {label}
          </BaseSelect.Label>
        ) : null}
        {/* The row is drawn whenever `actions` is passed, also as `null`, so a caller whose actions come and go (a Clear
            button) keeps one element tree: the trigger is never mounted again and keeps focus (M-11, P-6a/2). Left
            out, the trigger stands alone as before. */}
        {actions !== undefined ? (
          <div data-slot="select-row" className="flex items-center gap-1">
            {trigger}
            {actions}
          </div>
        ) : (
          trigger
        )}
      </div>
      <BaseSelect.Portal>
        <BaseSelect.Positioner
          sideOffset={6}
          alignItemWithTrigger={false}
          className="z-popover outline-none"
        >
          <BaseSelect.Popup
            ref={popupRef}
            // Hidden from roles, pointer and focus while closed, also through the close animation (M-48).
            render={(props, state) => (
              <ListPopupElement
                {...props}
                open={state.open}
                popupRef={popupRef}
                focusTarget={triggerRef}
                keyboardClose={keyboardClose}
              />
            )}
            data-slot="select-popup"
            className={cn(
              popupSurface(),
              "max-h-[min(var(--available-height),20rem)] min-w-[var(--anchor-width)] overflow-y-auto p-1"
            )}
            {...(actionRows.length > 0
              ? { style: listActionsScrollPadding(actionRows.length) }
              : {})}
          >
            {/* Named by the field (1.1.0, M-39 (4)): the trigger controls the list only while it is open, so during the
                close animation the listbox needs its own name. No id: the label's is Base UI's own. */}
            <BaseSelect.List
              {...(label || ariaLabel
                ? { "aria-label": label || ariaLabel }
                : {})}
            >
              {options.some((option) => option.group)
                ? groupOptions(options).map((section) =>
                    section.label === null ? (
                      section.options.map(item)
                    ) : (
                      <BaseSelect.Group key={`group:${section.label}`}>
                        <BaseSelect.GroupLabel
                          className={optionGroupLabelClass}
                        >
                          {section.label}
                        </BaseSelect.GroupLabel>
                        {section.options.map(item)}
                      </BaseSelect.Group>
                    )
                  )
                : options.map(item)}
              {actionRows.length > 0 ? (
                <div data-slot="list-actions" className={listActionsClass}>
                  {actionRows.map((action, index) => (
                    <BaseSelect.Item
                      key={listActionValue(index)}
                      value={listActionValue(index)}
                      label={listActionMatchLabel(action)}
                      data-slot="list-action"
                      className={listActionRowClass}
                    >
                      <ListActionContent action={action} />
                    </BaseSelect.Item>
                  ))}
                </div>
              ) : null}
            </BaseSelect.List>
            {footerShown ? (
              <div
                data-slot="select-footer"
                // The action rows hold the bottom of the list while it scrolls; the footer then follows them.
                className={
                  actionRows.length > 0
                    ? "mt-1 flex flex-col gap-0.5 border-t border-border pt-1"
                    : "bg-overlay sticky bottom-0 mt-1 flex flex-col gap-0.5 border-t border-border pt-1"
                }
              >
                {footer}
              </div>
            ) : null}
          </BaseSelect.Popup>
        </BaseSelect.Positioner>
      </BaseSelect.Portal>
    </BaseSelect.Root>
  )
}
