"use client"

import {
  Children,
  Fragment,
  createContext,
  isValidElement,
  useContext,
  useId,
  type ReactElement,
  type ReactNode,
} from "react"

import { NavItem } from "../components/nav-item"
import { cn } from "../lib/cn"
import { EmptyState } from "./empty-state"
import { RuleInput } from "./rule-input"

export interface SettingsCategory {
  id: string
  label: string
  icon?: ReactNode
  description?: string
  /**
   * Opt-in: the rail group this category belongs to. When any category has one, the rail draws one heading per group, in
   * the order the groups first appear, with that group's categories under it in their given order; categories with no
   * group form a block with no heading at the place the first of them appears. Without any group the rail is unchanged.
   */
  group?: string
  /** Opt-in: a count or short marker beside the label (the `NavItem` badge). Left out, nothing is drawn. */
  badge?: ReactNode
}

interface RailGroup {
  /** The group's heading; undefined for the categories that name no group. */
  label: string | undefined
  categories: SettingsCategory[]
}

/**
 * The categories gathered by `group`, each group once, in the order the groups first appear. A group is keyed and
 * labelled by its trimmed name, so "Company" and "Company " are one group; a blank name is no group.
 */
function railGroups(categories: SettingsCategory[]): RailGroup[] {
  const groups: RailGroup[] = []
  const byLabel = new Map<string | undefined, RailGroup>()
  for (const category of categories) {
    const label = category.group?.trim() || undefined
    let group = byLabel.get(label)
    if (!group) {
      group = { label, categories: [] }
      byLabel.set(label, group)
      groups.push(group)
    }
    group.categories.push(category)
  }
  return groups
}

interface SettingsContext {
  activeCategory: string
  query: string
  /** No recognised sections were found (they are wrapped): nothing is filtered. */
  unfiltered?: boolean
}
const Ctx = createContext<SettingsContext>({ activeCategory: "", query: "" })
/** True while rendering a section whose own title or description matches the query: all its rows show. */
const SectionMatchCtx = createContext(false)

export interface SettingRowProps {
  label: string
  help?: string
  /** A muted line under the control, such as "Default: 15 minutes". */
  defaultHint?: ReactNode
  /** Extra words the search matches besides the label and help. */
  keywords?: string[]
  /** The `id` of the control, so the label is bound to it. */
  htmlFor?: string
  layout?: "inline" | "stacked"
  /**
   * The control. A function receives the id of the visible label, to pass to a control without its own `id` as
   * `aria-labelledby` (a row without `htmlFor`).
   */
  children: ReactNode | ((labelId: string) => ReactNode)
}

export interface SettingsSectionProps {
  id: string
  /** The category id this section belongs to. */
  category: string
  title: string
  description?: string
  children: ReactNode
}

export interface SettingsLayoutProps {
  categories: SettingsCategory[]
  activeCategory: string
  onActiveCategoryChange: (id: string) => void
  searchValue: string
  onSearchChange: (value: string) => void
  searchPlaceholder?: string
  children: ReactNode
  className?: string
}

function rowMatches(p: SettingRowProps, query: string): boolean {
  const q = query.trim().toLowerCase()
  if (!q) return true
  return [p.label, p.help ?? "", ...(p.keywords ?? [])].some((t) =>
    t.toLowerCase().includes(q)
  )
}

/** Walks direct children (through fragments) and returns the elements of one component. */
function elementsOf<P>(children: ReactNode, type: unknown): ReactElement<P>[] {
  const out: ReactElement<P>[] = []
  for (const child of Children.toArray(children)) {
    if (!isValidElement<{ children?: ReactNode }>(child)) continue
    if (child.type === type) out.push(child as ReactElement<P>)
    else if (child.type === Fragment)
      out.push(...elementsOf<P>(child.props.children, type))
  }
  return out
}

function sectionTextMatches(s: SettingsSectionProps, query: string): boolean {
  const q = query.trim().toLowerCase()
  if (!q) return false
  return [s.title, s.description ?? ""].some((t) => t.toLowerCase().includes(q))
}

/** The number of rows shown for a section under a query (every row when the section's own text matches). */
function sectionMatchCount(s: SettingsSectionProps, query: string): number {
  const rows = elementsOf<SettingRowProps>(s.children, SettingRow)
  // Rows hidden inside a wrapper cannot be counted: the section stays and its rows filter themselves.
  if (rows.length === 0 || sectionTextMatches(s, query)) return rows.length || 1
  return rows.filter((r) => rowMatches(r.props, query)).length
}

function sectionVisible(
  s: SettingsSectionProps,
  ctx: SettingsContext,
  matchCount: number
) {
  if (ctx.unfiltered) return true
  return ctx.query.trim() ? matchCount > 0 : s.category === ctx.activeCategory
}

/**
 * Settings page frame: a category rail and a search box above the content. With no query the active category's sections
 * show; with a query, matching rows of every category show (a section whose title or description matches shows all its
 * rows). `SettingsSection` should be a direct child (or inside fragments) of the layout and `SettingRow` of its section,
 * so the layout can count matches and show the empty state. When no section is found that way, the children render
 * unfiltered.
 */
export function SettingsLayout({
  categories,
  activeCategory,
  onActiveCategoryChange,
  searchValue,
  onSearchChange,
  searchPlaceholder = "Search settings",
  children,
  className,
}: SettingsLayoutProps) {
  const railId = useId()
  const searching = searchValue.trim() !== ""
  const grouped = categories.some((c) => Boolean(c.group?.trim()))
  const sections = elementsOf<SettingsSectionProps>(children, SettingsSection)
  const unfiltered = sections.length === 0
  const ctx: SettingsContext = {
    activeCategory,
    query: searchValue,
    unfiltered,
  }
  const counts = sections.map((s) => sectionMatchCount(s.props, searchValue))
  const shown = sections.filter((s, i) =>
    sectionVisible(s.props, ctx, counts[i])
  )
  const total = counts.reduce((n, c) => n + c, 0)
  const nothing = searching && !unfiltered && shown.length === 0
  const status = !searching
    ? ""
    : unfiltered
      ? ""
      : total === 0
        ? "No settings found"
        : `${total} ${total === 1 ? "setting" : "settings"} found`
  const entry = (c: SettingsCategory) => (
    <li key={c.id} className="shrink-0 md:shrink">
      <NavItem
        label={c.label}
        icon={c.icon}
        badge={c.badge}
        active={c.id === activeCategory && !searching}
        onClick={() => {
          if (searching) onSearchChange("")
          onActiveCategoryChange(c.id)
        }}
      />
    </li>
  )
  return (
    <div
      data-slot="settings-layout"
      className={cn("flex w-full flex-col gap-4", className)}
    >
      <RuleInput
        rule="search"
        variant="search"
        label="Search settings"
        placeholder={searchPlaceholder}
        value={searchValue}
        onValueChange={onSearchChange}
      />
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:gap-8">
        <nav aria-label="Settings categories" className="md:w-56 md:shrink-0">
          {grouped ? (
            // Grouped rail: one labelled group per heading. Narrow screens keep the one horizontal scroller, each
            // heading inline before its entries; from md the groups stack, each heading above its entries.
            <div className="flex gap-4 overflow-x-auto md:flex-col md:overflow-visible">
              {railGroups(categories).map((group, index) =>
                group.label === undefined ? (
                  <ul
                    key={`${railId}-ungrouped`}
                    className="flex shrink-0 gap-1 md:shrink md:flex-col"
                  >
                    {group.categories.map(entry)}
                  </ul>
                ) : (
                  <div
                    key={group.label}
                    role="group"
                    aria-labelledby={`${railId}-group-${index}`}
                    data-slot="settings-rail-group"
                    className="flex shrink-0 items-center gap-1 md:shrink md:flex-col md:items-stretch"
                  >
                    <p
                      id={`${railId}-group-${index}`}
                      data-slot="settings-rail-group-label"
                      className="text-fg-muted shrink-0 px-3 text-xs font-semibold whitespace-nowrap md:pb-1"
                    >
                      {group.label}
                    </p>
                    <ul className="flex gap-1 md:flex-col">
                      {group.categories.map(entry)}
                    </ul>
                  </div>
                )
              )}
            </div>
          ) : (
            <ul className="flex gap-1 overflow-x-auto md:flex-col md:overflow-visible">
              {categories.map(entry)}
            </ul>
          )}
        </nav>
        <Ctx.Provider value={ctx}>
          <div className="flex min-w-0 flex-1 flex-col gap-8">
            <div role="status" aria-live="polite" className="sr-only">
              {status}
            </div>
            {nothing ? (
              <EmptyState
                title={`No settings match "${searchValue.trim()}"`}
                description="Try a different word or clear the search."
                headingLevel={2}
              />
            ) : (
              children
            )}
          </div>
        </Ctx.Provider>
      </div>
    </div>
  )
}

export function SettingsSection({
  id,
  category,
  title,
  description,
  children,
}: SettingsSectionProps) {
  const ctx = useContext(Ctx)
  const props = { id, category, title, description, children }
  if (!sectionVisible(props, ctx, sectionMatchCount(props, ctx.query)))
    return null
  const own = sectionTextMatches(props, ctx.query)
  return (
    <SectionMatchCtx.Provider value={own}>
      <section
        id={id}
        data-slot="settings-section"
        aria-labelledby={`${id}-title`}
        className="flex flex-col gap-3"
      >
        <div className="flex flex-col gap-1">
          <h2 id={`${id}-title`} className="text-fg text-base font-semibold">
            {title}
          </h2>
          {description ? (
            <p className="text-fg-muted text-sm">{description}</p>
          ) : null}
        </div>
        <div className="rounded-surface flex flex-col divide-y divide-border border border-border">
          {children}
        </div>
      </section>
    </SectionMatchCtx.Provider>
  )
}

export function SettingRow(props: SettingRowProps) {
  const {
    label,
    help,
    defaultHint,
    htmlFor,
    layout = "inline",
    children,
  } = props
  const { query, unfiltered } = useContext(Ctx)
  const sectionMatched = useContext(SectionMatchCtx)
  const labelId = useId()
  if (!unfiltered && !sectionMatched && !rowMatches(props, query)) return null
  const text = (
    <div className="flex min-w-0 flex-col gap-0.5">
      {htmlFor ? (
        <label htmlFor={htmlFor} className="text-fg text-sm font-medium">
          {label}
        </label>
      ) : (
        <span id={labelId} className="text-fg text-sm font-medium">
          {label}
        </span>
      )}
      {help ? <p className="text-fg-muted text-xs">{help}</p> : null}
    </div>
  )
  return (
    <div
      data-slot="setting-row"
      data-layout={layout}
      className={cn(
        "flex gap-3 p-4",
        layout === "inline"
          ? "flex-col sm:flex-row sm:items-center sm:justify-between sm:gap-6"
          : "flex-col"
      )}
    >
      {text}
      <div
        className={cn(
          "flex flex-col gap-1",
          layout === "inline" && "sm:items-end"
        )}
      >
        {typeof children === "function" ? children(labelId) : children}
        {defaultHint ? (
          <p className="text-fg-muted text-xs">{defaultHint}</p>
        ) : null}
      </div>
    </div>
  )
}
