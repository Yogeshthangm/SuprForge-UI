"use client"

import { Autocomplete as BaseAutocomplete } from "@base-ui/react/autocomplete"
import { Search } from "lucide-react"
import { useRef, useState } from "react"

import { cn } from "../lib/cn"
import { RULES, applyRule } from "../lib/field-rules"
import { popupItemClass, popupSurface } from "./overlay-shared"
import { ListPopupElement, closedByKeyboard } from "./select"

export interface SearchSuggestion {
  id: string
  label: string
  description?: string
  href?: string
}

export interface SearchSuggestionGroup {
  label: string
  items: SearchSuggestion[]
}

export interface SearchAutocompleteProps {
  groups: SearchSuggestionGroup[]
  /** The text in the box (controlled). Capped by the `search` field rule. */
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  onSelect?: (item: SearchSuggestion) => void
  loading?: boolean
  /** Default "No results". */
  emptyText?: string
  placeholder?: string
  disabled?: boolean
  name?: string
  id?: string
  "aria-label"?: string
  "aria-labelledby"?: string
  className?: string
}

const RULE = RULES.search

// Same field look as input.tsx, as literals (no cross-file class map).
const FIELD =
  "h-field-md w-full rounded-[var(--sf-radius-field,var(--sf-radius-control))] border border-control bg-[var(--sf-field-bg,var(--sf-field-fill,var(--sf-surface)))] " +
  "ps-9 pe-3 text-control-size leading-normal text-fg placeholder:text-fg-subtle outline-none " +
  "transition-[border-color,box-shadow] duration-(--sf-duration-fast) ease-sf " +
  "focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
const POPUP = cn(
  popupSurface(),
  "max-h-[min(var(--available-height),20rem)] w-[var(--anchor-width)] overflow-y-auto p-1"
)

/**
 * A search box with grouped suggestions on Base UI Autocomplete. The text is capped (`search` rule: 80); the list filters
 * live. From the moment the list closes, also through its close animation, its popup is hidden from roles, pointer and
 * focus (1.0.1, follow-up plan FP-3 from M-39/4-5; KNOWN-ISSUES.md BU-3).
 */
export function SearchAutocomplete({
  groups,
  value: valueProp,
  defaultValue = "",
  onValueChange,
  onSelect,
  loading = false,
  emptyText = "No results",
  placeholder = "Search…",
  disabled,
  name,
  id,
  "aria-label": ariaLabelProp,
  "aria-labelledby": ariaLabelledBy,
  className,
}: SearchAutocompleteProps) {
  // The default name applies only when nothing else names the box (a visible <label htmlFor={id}> or aria-labelledby).
  const ariaLabel =
    ariaLabelProp ?? (id || ariaLabelledBy ? undefined : "Search")
  const [inner, setInner] = useState(defaultValue)
  const value = valueProp !== undefined ? valueProp : inner
  const items = groups.map((g) => ({ value: g.label, items: g.items }))
  const { contains } = BaseAutocomplete.useFilter()
  // The closing popup is drawn through the kit-internal ListPopupElement (M-39/4-5), as the Combobox is (M-48).
  const inputRef = useRef<HTMLInputElement | null>(null)
  const popupRef = useRef<HTMLDivElement | null>(null)
  const keyboardClose = useRef(false)
  return (
    <BaseAutocomplete.Root
      items={items}
      value={value}
      onOpenChange={(open, details) => {
        if (!open) keyboardClose.current = closedByKeyboard(details.event)
      }}
      onValueChange={(next) => {
        const v = applyRule("search", next)
        if (valueProp === undefined) setInner(v)
        onValueChange?.(v)
      }}
      openOnInputClick
      itemToStringValue={(item: SearchSuggestion) => item.label}
      filter={(item: SearchSuggestion, query) =>
        contains(item.label, query.trim()) ||
        (item.description ? contains(item.description, query.trim()) : false)
      }
      disabled={disabled}
      {...(name ? { name } : {})}
    >
      <div className={cn("relative w-full", className)}>
        <Search
          aria-hidden
          className="text-fg-muted pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2"
        />
        <BaseAutocomplete.Input
          ref={inputRef}
          {...(id ? { id } : {})}
          type="text"
          inputMode={RULE.inputMode}
          maxLength={RULE.cap}
          placeholder={placeholder}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          data-slot="search-autocomplete"
          className={FIELD}
        />
      </div>
      <BaseAutocomplete.Portal>
        <BaseAutocomplete.Positioner
          sideOffset={6}
          className="z-popover outline-none"
        >
          <BaseAutocomplete.Popup
            ref={popupRef}
            // Hidden from roles, pointer and focus while closed, also through the close animation (M-39/4-5).
            render={(props, state) => (
              <ListPopupElement
                {...props}
                open={state.open}
                popupRef={popupRef}
                focusTarget={inputRef}
                keyboardClose={keyboardClose}
              />
            )}
            className={POPUP}
          >
            <BaseAutocomplete.Status className="text-fg-muted px-2 py-3 text-center text-sm empty:hidden">
              {loading ? "Searching…" : null}
            </BaseAutocomplete.Status>
            <BaseAutocomplete.Empty className="text-fg-muted px-2 py-3 text-center text-sm empty:hidden">
              {loading ? null : emptyText}
            </BaseAutocomplete.Empty>
            <BaseAutocomplete.List>
              {(group: { value: string; items: SearchSuggestion[] }) => (
                <BaseAutocomplete.Group key={group.value} items={group.items}>
                  <BaseAutocomplete.GroupLabel className="text-fg-muted px-2 py-1.5 text-xs font-medium">
                    {group.value}
                  </BaseAutocomplete.GroupLabel>
                  <BaseAutocomplete.Collection>
                    {(item: SearchSuggestion) => (
                      <BaseAutocomplete.Item
                        key={item.id}
                        value={item}
                        className={cn(
                          popupItemClass,
                          "flex-col items-start gap-0"
                        )}
                        onClick={() => onSelect?.(item)}
                        {...(item.href
                          ? { render: <a href={item.href} /> }
                          : {})}
                      >
                        <span className="truncate">{item.label}</span>
                        {item.description ? (
                          <span className="text-fg-muted truncate text-xs">
                            {item.description}
                          </span>
                        ) : null}
                      </BaseAutocomplete.Item>
                    )}
                  </BaseAutocomplete.Collection>
                </BaseAutocomplete.Group>
              )}
            </BaseAutocomplete.List>
          </BaseAutocomplete.Popup>
        </BaseAutocomplete.Positioner>
      </BaseAutocomplete.Portal>
    </BaseAutocomplete.Root>
  )
}
