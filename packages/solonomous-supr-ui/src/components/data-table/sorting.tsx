"use client"
import {
  createSortedRowModel,
  rowSortingFeature,
  skipFirstRun,
  sortFn_alphanumeric,
  sortFn_basic,
  sortFn_datetime,
  sortFn_text,
  tableMemo,
  type RowModel,
  type RowData,
  type SortingState,
  type Table,
  type TableFeatures,
} from "@tanstack/react-table"
import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react"
import { useState } from "react"

import { cn } from "../../lib/cn"
import { hasValue, withLazyRowsById, type AnyRow } from "./row-models"
import type { TableCapability } from "./core"
import type { DataTableSort } from "./types"

/* ------------------------------------------------------------------------------------------------------------------
 * Large data (10k–100k rows). TanStack's own sorted row model calls the column's sorting function for every
 * comparison, and that function reads `row.getValue()` (an own-property check on a per-row cache) and lowercases both
 * strings each time: ~1.7M comparisons and ~3.4M lowercased strings for 100k rows (280–450 ms in the browser). The
 * sorted row model below is a drop-in `sortedRowModel` slot with the SAME order (asc/desc, `invertSorting`,
 * `sortUndefined`, multi-sort, ties by row index) that:
 *  - reads and resolves each row's value once per (data, column, sorting function) and caches it;
 *  - sorts low-cardinality columns (names, statuses, departments) by rank with a stable counting sort, O(n), and the
 *    rest as an index sort over the cached values;
 *  - caches the permutation of the whole data set per sorting state, so toggling direction back, or sorting a
 *    filtered or searched subset, is a linear walk instead of a new sort.
 * Nested rows, plain-function comparators and partial sorting stay on TanStack's own algorithm (`fallback`).
 * ---------------------------------------------------------------------------------------------------------------- */
type ValueSortFn = ((
  rowA: AnyRow,
  rowB: AnyRow,
  columnId: string
) => number) & {
  /** Present on sorting functions built with `constructSortFn` (all built-ins): compares two resolved values. */
  sort?: (
    a: unknown,
    b: unknown,
    rowA: AnyRow,
    rowB: AnyRow,
    columnId: string
  ) => number
  resolveDataValue?: (value: unknown) => unknown
}
interface SortEntry {
  id: string
  desc: boolean
  invert: boolean
  sortUndefined: unknown
  fn: ValueSortFn & { sort: NonNullable<ValueSortFn["sort"]> }
  accessor: (original: unknown, index: number) => unknown
}
interface ColumnValues {
  raw: unknown[]
  resolved: unknown[]
}
interface SortCache {
  core: unknown
  values: Map<string, ColumnValues>
  perms: Map<string, Int32Array>
}
interface SortTable {
  atoms: { sorting?: { get(): SortingState | undefined } }
  options?: { manualSorting?: boolean }
  getColumn(id: string):
    | {
        getCanSort(): boolean
        getSortFn(): unknown
        accessorFn?: (original: unknown, index: number) => unknown
        columnDef: { invertSorting?: boolean; sortUndefined?: unknown }
      }
    | undefined
  getPreSortedRowModel(): RowModel<any, any> // eslint-disable-line @typescript-eslint/no-explicit-any -- see AnyRow
  getCoreRowModel(): RowModel<any, any> // eslint-disable-line @typescript-eslint/no-explicit-any -- see AnyRow
  autoResetPageIndex?: () => void
}

/** Built-in comparators whose result depends only on the two resolved values (safe to sort distinct values once). */
const VALUE_ONLY_SORT_FNS = new Set<unknown>([
  sortFn_alphanumeric,
  sortFn_text,
  sortFn_datetime,
  sortFn_basic,
])
const MAX_CACHED_PERMS = 6
const sortCaches = new WeakMap<object, SortCache>()
const fnIds = new WeakMap<object, number>()
let nextFnId = 1
function fnId(fn: object) {
  let id = fnIds.get(fn)
  if (id === undefined) {
    id = nextFnId++
    fnIds.set(fn, id)
  }
  return id
}

/** Each core row's value for one sorting entry, read once (accessor = what `row.getValue` caches) and resolved once. */
function columnValues(
  cache: SortCache,
  entry: SortEntry,
  coreRows: AnyRow[]
): ColumnValues {
  const key = `${entry.id}\u0001${fnId(entry.fn)}`
  let values = cache.values.get(key)
  if (!values) {
    const n = coreRows.length
    const raw = new Array<unknown>(n)
    const resolved = new Array<unknown>(n)
    const resolve = entry.fn.resolveDataValue
    for (let i = 0; i < n; i++) {
      const row = coreRows[i]!
      const value = entry.accessor(row.original, row.index)
      raw[i] = value
      resolved[i] = resolve ? resolve(value) : value
    }
    values = { raw, resolved }
    cache.values.set(key, values)
  }
  return values
}

/** TanStack's row comparator (createSortedRowModel) over core row indexes and cached values. */
function compareIndexes(
  entries: SortEntry[],
  values: ColumnValues[],
  coreRows: AnyRow[]
) {
  return (a: number, b: number) => {
    for (let k = 0; k < entries.length; k++) {
      const entry = entries[k]!
      const v = values[k]!
      let result = 0
      if (entry.sortUndefined) {
        const aUndefined = v.raw[a] === undefined
        const bUndefined = v.raw[b] === undefined
        if (aUndefined && bUndefined) continue
        if (aUndefined || bUndefined) {
          if (entry.sortUndefined === "first") return aUndefined ? -1 : 1
          if (entry.sortUndefined === "last") return aUndefined ? 1 : -1
          result = aUndefined
            ? (entry.sortUndefined as number)
            : -(entry.sortUndefined as number)
        }
      }
      if (result === 0)
        result = entry.fn.sort(
          v.resolved[a],
          v.resolved[b],
          coreRows[a]!,
          coreRows[b]!,
          entry.id
        )
      if (result !== 0) {
        if (entry.desc) result *= -1
        if (entry.invert) result *= -1
        return result
      }
    }
    return a - b
  }
}

/**
 * Where rows whose raw value is undefined go for one entry (TanStack `sortUndefined`, default 1 = after defined
 * values in ascending order), or null when they are compared like any other value.
 */
function undefinedPlacement(entry: SortEntry): "first" | "last" | null {
  const su = entry.sortUndefined
  if (!su) return null
  if (su === "first" || su === "last") return su
  return (su as number) * (entry.desc ? -1 : 1) * (entry.invert ? -1 : 1) > 0
    ? "last"
    : "first"
}

/**
 * Stable counting sort by rank for a single value-only entry: distinct values are sorted once (values comparing
 * equal share a rank), then rows are placed by rank in index order, so ties keep ascending row index in both
 * directions, exactly like TanStack; undefined values go first or last per `sortUndefined`. Returns null for
 * high-cardinality columns (the index sort is cheaper there).
 */
function rankSort(
  values: ColumnValues,
  compare: (a: unknown, b: unknown) => number,
  flip: boolean,
  placement: "first" | "last" | null
): Int32Array | null {
  const { raw, resolved } = values
  const n = resolved.length
  const limit = Math.max(256, n >> 2)
  const codes = new Int32Array(n)
  const ids = new Map<unknown, number>()
  const distinct: unknown[] = []
  for (let i = 0; i < n; i++) {
    if (placement && raw[i] === undefined) {
      codes[i] = -1
      continue
    }
    const value = resolved[i]
    let code = ids.get(value)
    if (code === undefined) {
      code = distinct.length
      if (code >= limit) return null
      ids.set(value, code)
      distinct.push(value)
    }
    codes[i] = code
  }
  const order = distinct
    .map((_, i) => i)
    .sort((a, b) => compare(distinct[a], distinct[b]) || a - b)
  const rankOf = new Int32Array(distinct.length)
  let last = 0
  for (let k = 0; k < order.length; k++) {
    if (k > 0 && compare(distinct[order[k - 1]!], distinct[order[k]!]) !== 0)
      last++
    rankOf[order[k]!] = last
  }
  if (flip)
    for (let c = 0; c < rankOf.length; c++) rankOf[c] = last - rankOf[c]!
  // Bucket keys: undefined rows in bucket 0 ('first') or last + 1 ('last'); the others by rank.
  const shift = placement === "first" ? 1 : 0
  const special = placement === "first" ? 0 : last + 1
  const keys = new Int32Array(n)
  const start = new Int32Array(last + 4)
  for (let i = 0; i < n; i++) {
    const key = codes[i]! < 0 ? special : rankOf[codes[i]!]! + shift
    keys[i] = key
    start[key + 1]!++
  }
  for (let k = 1; k < start.length; k++) start[k]! += start[k - 1]!
  const out = new Int32Array(n)
  for (let i = 0; i < n; i++) out[start[keys[i]!]!++] = i
  return out
}

function sortedIndexes(
  entries: SortEntry[],
  cache: SortCache,
  coreRows: AnyRow[],
  subset?: number[]
): Int32Array {
  const values = entries.map((entry) => columnValues(cache, entry, coreRows))
  const indexes = subset ?? Array.from({ length: coreRows.length }, (_, i) => i)
  const only = entries[0]!
  if (entries.length === 1 && VALUE_ONLY_SORT_FNS.has(only.fn)) {
    const flip = only.desc !== only.invert
    if (!subset) {
      const ranked = rankSort(
        values[0]!,
        only.fn.sort as unknown as (a: unknown, b: unknown) => number,
        flip,
        undefinedPlacement(only)
      )
      if (ranked) return ranked
    }
    const resolved = values[0]!.resolved
    if (
      only.fn === sortFn_basic &&
      resolved.every((v) => typeof v === "number" && v === v)
    ) {
      // Plain numbers (no NaN): the difference has compareBasic's sign (0 for equal values and for ±Infinity pairs).
      const num = Float64Array.from(resolved as number[])
      const sign = flip ? -1 : 1
      indexes.sort((a, b) => (num[a]! - num[b]!) * sign || a - b)
      return Int32Array.from(indexes)
    }
  }
  indexes.sort(compareIndexes(entries, values, coreRows))
  return Int32Array.from(indexes)
}

/* eslint-disable @typescript-eslint/no-explicit-any -- see AnyRow (the signature wraps over several lines) */
function indexedSortedRowModel(
  table: SortTable,
  fallback: () => RowModel<any, any>
): RowModel<any, any> {
  /* eslint-enable @typescript-eslint/no-explicit-any */
  const pre = table.getPreSortedRowModel()
  const sorting = table.atoms.sorting?.get()
  const stale = sortCaches.get(table)
  if (stale && stale.core !== table.getCoreRowModel()) sortCaches.delete(table) // never keep an old row model alive
  if (!pre.rows.length || !sorting?.length || table.options?.manualSorting)
    return pre
  const entries: SortEntry[] = []
  for (const sort of sorting) {
    const column = table.getColumn(sort.id)
    if (!column || !column.getCanSort() || !column.accessorFn) continue
    const fn = column.getSortFn() as ValueSortFn
    if (typeof fn.sort !== "function") return fallback()
    entries.push({
      id: sort.id,
      desc: Boolean(sort.desc),
      invert: Boolean(column.columnDef.invertSorting),
      sortUndefined: column.columnDef.sortUndefined,
      fn: fn as SortEntry["fn"],
      accessor: column.accessorFn,
    })
  }
  if (!entries.length) return pre
  const core = table.getCoreRowModel()
  const coreRows = core.rows as AnyRow[]
  const preRows = pre.rows as AnyRow[]
  for (let i = 0; i < preRows.length; i++) {
    const row = preRows[i]!
    if (row.subRows.length || coreRows[row.index] !== row) return fallback()
  }
  let cache = sortCaches.get(table)
  if (!cache || cache.core !== core) {
    cache = { core, values: new Map(), perms: new Map() }
    sortCaches.set(table, cache)
  }
  const signature = entries
    .map(
      (e) =>
        `${e.id}\u0001${fnId(e.fn)}\u0001${e.desc ? 1 : 0}${e.invert ? 1 : 0}\u0001${String(e.sortUndefined ?? "")}`
    )
    .join("\u0002")
  const isSubset = preRows.length !== coreRows.length
  let perm = cache.perms.get(signature)
  let rows: AnyRow[]
  if (!perm && isSubset && preRows.length * 8 < coreRows.length) {
    // A narrow subset (e.g. a search) with no full permutation yet: sort just these rows.
    const order = sortedIndexes(
      entries,
      cache,
      coreRows,
      preRows.map((r) => r.index)
    )
    rows = Array.from(order, (i) => coreRows[i]!)
  } else {
    if (!perm) {
      perm = sortedIndexes(entries, cache, coreRows)
      cache.perms.set(signature, perm)
      if (cache.perms.size > MAX_CACHED_PERMS)
        cache.perms.delete(cache.perms.keys().next().value!)
    }
    if (isSubset) {
      const keep = new Uint8Array(coreRows.length)
      for (let i = 0; i < preRows.length; i++) keep[preRows[i]!.index] = 1
      rows = []
      for (let k = 0; k < perm.length; k++)
        if (keep[perm[k]!]) rows.push(coreRows[perm[k]!]!)
    } else {
      rows = new Array<AnyRow>(perm.length)
      for (let k = 0; k < perm.length; k++) rows[k] = coreRows[perm[k]!]!
    }
  }
  return withLazyRowsById(rows, rows.slice(), () => pre.rowsById)
}

/** Drop-in for `createSortedRowModel()` (same slot, same memo dependencies, same page-index auto reset). */
function createIndexedSortedRowModel<
  TFeatures extends TableFeatures,
  TData extends RowData,
>(): (table: Table<TFeatures, TData>) => () => RowModel<TFeatures, TData> {
  const tanstackSorted = createSortedRowModel<TFeatures, TData>()
  return (table) => {
    const fallback = tanstackSorted(table) as () => RowModel<any, any> // eslint-disable-line @typescript-eslint/no-explicit-any -- see AnyRow
    const t = table as unknown as SortTable
    return tableMemo({
      feature: "rowSortingFeature",
      table,
      fnName: "table.getSortedRowModel",
      memoDeps: () => [t.atoms.sorting?.get(), t.getPreSortedRowModel()],
      fn: () =>
        indexedSortedRowModel(t, fallback) as RowModel<TFeatures, TData>,
      onAfterUpdate: skipFirstRun(() => t.autoResetPageIndex?.()),
    })
  }
}

/** Sorting capability: click a header's button to sort (ascending first for every type), shift-click for multi-sort. */
const sortingFeatures = {
  rowSortingFeature,
  sortedRowModel: createIndexedSortedRowModel(),
  sortFns: {
    alphanumeric: sortFn_alphanumeric,
    text: sortFn_text,
    datetime: sortFn_datetime,
    basic: sortFn_basic,
  },
}

export interface SortingProps {
  /** Controlled sort state (a server-driven table: the screen owns it, e.g. in the URL). Pass with `onSortingChange`. */
  sorting?: DataTableSort[]
  /** Receives the next sort state when a header is pressed. */
  onSortingChange?: (next: DataTableSort[]) => void
  /** The rows arrive already sorted (by the server): the table does not sort them again. Sortable columns still need an accessor. */
  manualSorting?: boolean
  /**
   * What a header press does. `"cycle"` (default, the pack): none, ascending, descending, none. `"toggle"` (the old
   * ui-v1 table): a column that is not ascending becomes ascending, an ascending one becomes descending; never none.
   */
  sortCycle?: "cycle" | "toggle"
  /**
   * `"icon"` (default): the chevron icons. `"text"`: the sorted column shows " ↑" / " ↓" after its label, so its button
   * is named "Label ↑" / "Label ↓".
   */
  sortIndicator?: "icon" | "text"
}

/*
 * The sort header button (P5 R2). Its box reads optional tokens whose fallbacks are the classes before P5, so a theme
 * that leaves them unset (Atlas, WebAlly glass) renders as before:
 *   --sf-table-sort-px       inline padding, pulled back by the same negative margin so the header text stays aligned
 *                            (fallback 1 spacing step = px-1 / -mx-1)
 *   --sf-table-sort-min      the visible box's minimum height and width (fallback 6 steps = min-h-6 / min-w-6, 24 px)
 *   --sf-radius-table-sort   its radius, seen on the focus ring (fallback the control radius = rounded-control)
 * SuprWorks sets 0 / 0 / 0: ui-v1's DataTableSortHeader is a plain text button, so the header row stays 44 px (a 24 px box
 * made it 49). The 24 px target (WCAG 2.5.8) is the hit area in every theme: a centred, invisible ::after at least
 * 24 x 24, absolutely positioned, so it never adds to the row height (where the box is already 24 px it is the box).
 */
const SORT_BOX =
  "relative inline-flex items-center gap-1 outline-none hover:text-fg focus-visible:ring-2 focus-visible:ring-ring " +
  "rounded-[var(--sf-radius-table-sort,var(--sf-radius-control))] " +
  "-mx-[var(--sf-table-sort-px,calc(var(--spacing)*1))] px-[var(--sf-table-sort-px,calc(var(--spacing)*1))] " +
  "min-h-[var(--sf-table-sort-min,calc(var(--spacing)*6))] min-w-[var(--sf-table-sort-min,calc(var(--spacing)*6))] " +
  "after:absolute after:top-1/2 after:left-1/2 after:-translate-1/2 after:size-full after:min-h-6 after:min-w-6"

export const sorting: TableCapability<SortingProps> = {
  id: "sorting",
  features: sortingFeatures,
  signature: (c) => (c.enableSorting === false ? "0" : "1"),
  build: () => ({
    column: (c) => ({
      enableSorting: hasValue(c) && c.enableSorting !== false,
      sortFn: "auto",
    }),
  }),
  useSetup: ({ props }) => {
    const {
      sorting: controlled,
      onSortingChange,
      manualSorting,
      sortCycle = "cycle",
      sortIndicator = "icon",
    } = props as SortingProps
    const [inner, setInner] = useState<SortingState>([])
    const sortingState: SortingState = controlled ?? inner
    const emit = (next: SortingState) => {
      if (controlled === undefined) setInner(next)
      onSortingChange?.(next.map((s) => ({ id: s.id, desc: s.desc })))
    }
    return {
      state: { sorting: sortingState },
      options: {
        onSortingChange: (
          u: SortingState | ((o: SortingState) => SortingState)
        ) => emit(typeof u === "function" ? u(sortingState) : u),
        ...(manualSorting ? { manualSorting: true } : {}),
        // First click sorts ascending for every type (v9 defaults numbers to descending first).
        sortDescFirst: false,
      },
      render: () => ({
        headerCell: (header, def) => {
          const column = header.column
          const dir = column.getIsSorted() as "asc" | "desc" | false
          const ariaSort =
            dir === "asc"
              ? ("ascending" as const)
              : dir === "desc"
                ? ("descending" as const)
                : undefined
          if (!column.getCanSort()) return { ariaSort }
          return {
            ariaSort,
            content: (
              <button
                type="button"
                // A node header (an icon) has no text of its own: headerLabel names the button, with the same
                // arrow a string header gets in text-indicator mode.
                {...(typeof def.header !== "string" && def.headerLabel
                  ? {
                      "aria-label":
                        sortIndicator === "text" && dir
                          ? `${def.headerLabel} ${dir === "asc" ? "↑" : "↓"}`
                          : def.headerLabel,
                    }
                  : {})}
                onClick={
                  sortCycle === "toggle"
                    ? () => emit([{ id: column.id, desc: dir === "asc" }])
                    : column.getToggleSortingHandler()
                }
                // The sorted header's colour is the optional --sf-table-sort-active-fg (fallback fg; SuprWorks currentColor:
                // ui-v1 kept the sorted header in the header colour and only darkened it on hover). SORT_BOX: the box.
                className={cn(
                  SORT_BOX,
                  dir &&
                    "text-[color:var(--sf-table-sort-active-fg,var(--sf-fg))]"
                )}
              >
                {def.header}
                {sortIndicator === "text" ? (
                  dir ? (
                    dir === "asc" ? (
                      " ↑"
                    ) : (
                      " ↓"
                    )
                  ) : null
                ) : dir === "asc" ? (
                  <ArrowUp aria-hidden className="size-3.5" />
                ) : dir === "desc" ? (
                  <ArrowDown aria-hidden className="size-3.5" />
                ) : (
                  <ChevronsUpDown aria-hidden className="size-3.5 opacity-50" />
                )}
              </button>
            ),
          }
        },
      }),
    }
  },
}
