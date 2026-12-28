"use client"

import { Collapsible } from "@base-ui/react/collapsible"
import { ChevronDown, Search } from "lucide-react"
import type { ReactNode } from "react"

import { Button, type ButtonTone } from "../components/button"
import { Select } from "../components/select"
import { cn } from "../lib/cn"
import { RuleInput } from "./rule-input"

/**
 * FilterToolbar: the list toolbar (search, filters, clear, extra controls, actions) on pack parts.
 *   row     `flex flex-wrap items-center gap-2`
 *   search  a bordered 40 px box (control border, surface fill, control radius) holding a search icon and a bare
 *           `RuleInput rule="search"` (typing filter and 80-character cap of FFR v1.0)
 *   filter  pack `Select variant="filter" fit`; the first option is "all" (value ""), mapped back to "" for `onChange`
 *   clear   `Button variant="link"`, shown only with `canClear`, `onClear` and a `clearLabel`; `clearTone` picks the link's
 *           tone (opt-in, P7: `muted` is ui-v1's grey link; default the accent link, as before). Its minimum height is
 *           the optional --sf-filter-clear-min-h (fallback auto, today's 20 px line: the link geometry's `h-auto`
 *           outranks the `h-10` here); SuprWorks sets ui-v1's 40 px (`h-10`).
 *   then `children` (extra controls) and `actions` (pushed to the end).
 * `highlighted` on the search or a filter adds the `agent-ring` utility. Every visible string and accessible name comes
 * from props. Values are plain strings; "" means "all" (the select needs a non-empty item value, so "" travels as an
 * internal sentinel).
 */
export interface FilterToolbarSearch {
  value: string
  onChange: (value: string) => void
  /** Accessible name of the box. */
  label: string
  placeholder?: string
  highlighted?: boolean
}

export interface FilterToolbarOption {
  value: string
  label: string
}

export interface FilterToolbarFilter {
  id: string
  /** Accessible name of the trigger. */
  label: string
  /** Current value; "" = all. */
  value: string
  /** Label of the "all" option (value ""). */
  allLabel: string
  options: FilterToolbarOption[]
  onChange: (value: string) => void
  highlighted?: boolean
}

export interface FilterToolbarProps {
  search?: FilterToolbarSearch
  filters?: FilterToolbarFilter[]
  canClear?: boolean
  onClear?: () => void
  clearLabel?: ReactNode
  /** The Clear link's tone: `accent` (default) or `muted` grey (ui-v1's FilterToolbar clear). */
  clearTone?: ButtonTone
  children?: ReactNode
  actions?: ReactNode
  className?: string
  /**
   * `bar` (default): today's inline wrapping bar. `sidebar`: a stacked panel for a page's side column: a header (title,
   * active count, Clear), the search, then each filter as a collapsible group. `dialog`: the same stack with the groups
   * always open, for the body of a filter dialog or sheet (the app supplies the dialog).
   */
  layout?: "bar" | "sidebar" | "dialog"
  /** Stacked layouts: the header text, for example "Filters". Without it the header shows only the count and Clear. */
  title?: ReactNode
  /** Stacked layouts: the active-filter count shown beside the title, for example `(n) => n + " active"`. Hidden at 0 and without it. */
  activeLabel?: (count: number) => ReactNode
  /** Stacked layouts: collapsible groups. Default true for `sidebar`, false for `dialog`. */
  collapsibleGroups?: boolean
  /** Stacked layouts: the level of the title heading (2, 3 or 4). Default 3. */
  headingLevel?: 2 | 3 | 4
}

const ALL = "__all__"
const toSelect = (v: string) => (v === "" ? ALL : v)
const fromSelect = (v: string) => (v === ALL ? "" : v)

export function FilterToolbar({
  search,
  filters = [],
  canClear = false,
  onClear,
  clearLabel,
  clearTone,
  children,
  actions,
  className,
  layout = "bar",
  title,
  activeLabel,
  collapsibleGroups,
  headingLevel = 3,
}: FilterToolbarProps) {
  if (layout !== "bar") {
    const count =
      filters.filter((f) => f.value !== "").length + (search?.value ? 1 : 0)
    const collapsible = collapsibleGroups ?? layout === "sidebar"
    const Heading = `h${headingLevel}` as "h2" | "h3" | "h4"
    return (
      <div
        data-slot="filter-toolbar"
        data-layout={layout}
        className={cn("flex w-full flex-col gap-3", className)}
      >
        {title || activeLabel || (canClear && onClear && clearLabel) ? (
          <div className="flex items-center gap-2">
            {title ? (
              <Heading className="text-fg text-sm font-semibold">{title}</Heading>
            ) : null}
            {activeLabel && count > 0 ? (
              <span
                data-slot="filter-count"
                className="rounded-pill bg-accent-soft text-accent-text px-2 text-xs"
              >
                {activeLabel(count)}
              </span>
            ) : null}
            {canClear && onClear && clearLabel ? (
              <Button
                variant="link"
                {...(clearTone ? { tone: clearTone } : {})}
                className="ml-auto px-0 text-[13px]"
                onClick={onClear}
              >
                {clearLabel}
              </Button>
            ) : null}
          </div>
        ) : null}
        {search ? (
          <div
            className={cn(
              "border-control bg-[var(--sf-field-fill,var(--sf-surface))] shadow-[var(--sf-outline-shadow,0_0_#0000)] flex h-10 w-full items-center gap-2 rounded-[var(--sf-radius-filter,var(--sf-radius-control))] border px-3 focus-within:border-ring focus-within:ring-2 focus-within:ring-ring",
              search.highlighted && "agent-ring"
            )}
          >
            <Search aria-hidden className="text-fg-subtle size-4 shrink-0" />
            <RuleInput
              rule="search"
              look="bare"
              value={search.value}
              onValueChange={search.onChange}
              aria-label={search.label}
              {...(search.placeholder ? { placeholder: search.placeholder } : {})}
              className="flex-1 text-[13px]"
            />
          </div>
        ) : null}
        {filters.map((f) => {
          const select = (
            <Select
              variant="filter"
              aria-label={f.label}
              value={toSelect(f.value)}
              onValueChange={(v) => f.onChange(fromSelect(v))}
              options={[
                { value: ALL, label: f.allLabel },
                ...f.options.map((o) => ({
                  value: toSelect(o.value),
                  label: o.label,
                })),
              ]}
              className={cn("rounded-control w-full", f.highlighted && "agent-ring")}
            />
          )
          return collapsible ? (
            <Collapsible.Root
              key={f.id}
              defaultOpen
              data-slot="filter-group"
              className="border-border-subtle flex flex-col gap-2 border-b pb-3"
            >
              <Collapsible.Trigger className="text-fg group/trigger flex w-full items-center justify-between rounded-control text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring">
                {f.label}
                <ChevronDown
                  aria-hidden
                  className="size-4 transition-transform duration-[var(--sf-duration-fast)] group-data-[panel-open]/trigger:rotate-180 motion-reduce:transition-none"
                />
              </Collapsible.Trigger>
              <Collapsible.Panel>{select}</Collapsible.Panel>
            </Collapsible.Root>
          ) : (
            <div key={f.id} data-slot="filter-group" className="flex flex-col gap-1.5">
              <span className="text-fg text-sm font-medium">{f.label}</span>
              {select}
            </div>
          )
        })}
        {children}
        {actions ? (
          <div className="flex items-center justify-end gap-2">{actions}</div>
        ) : null}
      </div>
    )
  }
  return (
    <div
      data-slot="filter-toolbar"
      className={cn("flex flex-wrap items-center gap-2", className)}
    >
      {search ? (
        <div
          className={cn(
            "border-control bg-[var(--sf-field-fill,var(--sf-surface))] shadow-[var(--sf-outline-shadow,0_0_#0000)] flex h-10 min-w-[220px] flex-1 items-center gap-2 rounded-[var(--sf-radius-filter,var(--sf-radius-control))] border px-3 focus-within:border-ring focus-within:ring-2 focus-within:ring-ring",
            search.highlighted && "agent-ring"
          )}
        >
          <Search aria-hidden className="text-fg-subtle size-4 shrink-0" />
          <RuleInput
            rule="search"
            look="bare"
            value={search.value}
            onValueChange={search.onChange}
            aria-label={search.label}
            {...(search.placeholder ? { placeholder: search.placeholder } : {})}
            className="flex-1 text-[13px]"
          />
        </div>
      ) : null}
      {filters.map((f) => (
        <Select
          key={f.id}
          variant="filter"
          fit
          aria-label={f.label}
          value={toSelect(f.value)}
          onValueChange={(v) => f.onChange(fromSelect(v))}
          options={[
            { value: ALL, label: f.allLabel },
            ...f.options.map((o) => ({
              value: toSelect(o.value),
              label: o.label,
            })),
          ]}
          className={cn("rounded-control", f.highlighted && "agent-ring")}
        />
      ))}
      {canClear && onClear && clearLabel ? (
        <Button
          variant="link"
          {...(clearTone ? { tone: clearTone } : {})}
          className="h-10 min-h-[var(--sf-filter-clear-min-h,auto)] px-3 text-[13px]"
          onClick={onClear}
        >
          {clearLabel}
        </Button>
      ) : null}
      {children}
      {actions ? (
        <div className="ml-auto flex items-center gap-2">{actions}</div>
      ) : null}
    </div>
  )
}
