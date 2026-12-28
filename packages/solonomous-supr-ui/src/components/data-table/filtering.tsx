"use client"
import {
  columnFilteringFeature,
  createFilteredRowModel,
  filterFn_equalsString,
  filterFn_includesString,
  globalFilteringFeature,
  makeObjectMap,
  skipFirstRun,
  tableMemo,
  type ColumnFiltersState,
  type FilterFn,
  type RowData,
  type RowModel,
  type Table,
  type TableFeatures,
} from "@tanstack/react-table"
import { Search } from "lucide-react"
import { useDeferredValue, useEffect, useMemo, useState } from "react"

import { Input } from "../input"
import { Select } from "../select"
import {
  colId,
  hasValue,
  valueOf,
  withLazyRowsById,
  type AnyRow,
  headerText,
} from "./row-models"
import type { TableCapability } from "./core"
import type { ColumnDef } from "./types"

interface FilterColumn {
  id: string
  getFilterFn(): FilterFn<any, any> | undefined // eslint-disable-line @typescript-eslint/no-explicit-any -- see AnyRow
  getCanGlobalFilter(): boolean
}
interface FilterTable {
  atoms: {
    columnFilters?: { get(): ColumnFiltersState | undefined }
    globalFilter?: { get(): unknown }
  }
  options: { filterFromLeafRows?: boolean }
  getPreFilteredRowModel(): RowModel<any, any> // eslint-disable-line @typescript-eslint/no-explicit-any -- see AnyRow
  getColumn(id: string): FilterColumn | undefined
  getAllLeafColumns(): FilterColumn[]
  getGlobalFilterFn(): (FilterFn<any, any> & { wholeRow?: boolean }) | undefined // eslint-disable-line @typescript-eslint/no-explicit-any -- see AnyRow
  autoResetPageIndex?: () => void
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- feature-set agnostic filter function (see AnyRow)
type AnyFilterFn = FilterFn<any, any>

/**
 * Filtered row model for flat rows with TanStack's result (rows passing every column filter and, when a global
 * filter is set, at least one globally filterable column), without TanStack's per-row bookkeeping: its version
 * allocates two maps per row on every pass and writes each row's results into them (only column faceting reads
 * them, and this table does not register it), calls the global filter once per column, and builds the id map
 * eagerly. With no filter it returns the input model untouched. Nested rows and `filterFromLeafRows` use TanStack's
 * own algorithm (`fallback`).
 */
/* eslint-disable @typescript-eslint/no-explicit-any -- see AnyRow (the signature wraps over several lines) */
function indexedFilteredRowModel(
  table: FilterTable,
  fallback: () => RowModel<any, any>
): RowModel<any, any> {
  /* eslint-enable @typescript-eslint/no-explicit-any */
  const pre = table.getPreFilteredRowModel()
  const columnFilters = table.atoms.columnFilters?.get()
  const globalFilter = table.atoms.globalFilter?.get()
  const hasGlobal =
    globalFilter !== undefined && globalFilter !== null && globalFilter !== ""
  if (!pre.rows.length || (!columnFilters?.length && !hasGlobal)) return pre
  if (table.options.filterFromLeafRows) return fallback()
  let current: AnyRow = pre.rows[0]!
  const metaWriter = (id: string) => (meta: unknown) => {
    const row = current as unknown as {
      columnFiltersMeta?: Record<string, unknown>
    }
    ;(row.columnFiltersMeta ??= makeObjectMap<unknown>())[id] = meta
  }
  const filters: {
    id: string
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- see AnyRow
    fn: FilterFn<any, any>
    value: unknown
    addMeta: (meta: unknown) => void
  }[] = []
  for (const filter of columnFilters ?? []) {
    const fn = table.getColumn(filter.id)?.getFilterFn()
    if (!fn) continue
    filters.push({
      id: filter.id,
      fn,
      value: fn.resolveFilterValue?.(filter.value) ?? filter.value,
      addMeta: metaWriter(filter.id),
    })
  }
  const globalFn = hasGlobal ? table.getGlobalFilterFn() : undefined
  const globalColumns = globalFn
    ? table.getAllLeafColumns().filter((c) => c.getCanGlobalFilter())
    : []
  const globals = globalFn
    ? globalColumns.map((c) => ({
        id: c.id,
        value: globalFn.resolveFilterValue?.(globalFilter) ?? globalFilter,
        addMeta: metaWriter(c.id),
      }))
    : []
  // The table's own search index answers for the whole row in one call.
  const wholeRow = Boolean(globalFn?.wholeRow) && globals.length > 0
  if (!filters.length && !globals.length) return pre
  const rows = pre.rows as AnyRow[]
  const out: AnyRow[] = []
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i]!
    if (row.subRows.length) return fallback()
    current = row
    let pass = true
    for (let k = 0; k < filters.length; k++) {
      const f = filters[k]!
      if (!f.fn(row, f.id, f.value, f.addMeta)) {
        pass = false
        break
      }
    }
    if (pass && globals.length) {
      if (wholeRow) pass = globalFn!(row, globals[0]!.id, globals[0]!.value)
      else {
        pass = false
        for (let k = 0; k < globals.length; k++) {
          const g = globals[k]!
          if (globalFn!(row, g.id, g.value, g.addMeta)) {
            pass = true
            break
          }
        }
      }
    }
    if (pass) out.push(row)
  }
  return withLazyRowsById(out, out.slice(), () => {
    const byId = makeObjectMap<AnyRow>()
    for (let i = 0; i < out.length; i++) byId[out[i]!.id] = out[i]!
    return byId
  })
}

/** Drop-in for `createFilteredRowModel()` (same slot, same memo dependencies, same page-index auto reset). */
function createIndexedFilteredRowModel<
  TFeatures extends TableFeatures,
  TData extends RowData,
>(): (table: Table<TFeatures, TData>) => () => RowModel<TFeatures, TData> {
  const tanstackFiltered = createFilteredRowModel<TFeatures, TData>()
  return (table) => {
    const fallback = tanstackFiltered(table) as () => RowModel<any, any> // eslint-disable-line @typescript-eslint/no-explicit-any -- see AnyRow
    const t = table as unknown as FilterTable
    return tableMemo({
      feature: "columnFilteringFeature",
      table,
      fnName: "table.getFilteredRowModel",
      memoDeps: () => [
        t.getPreFilteredRowModel(),
        t.atoms.columnFilters?.get(),
        t.atoms.globalFilter?.get(),
      ],
      fn: () =>
        indexedFilteredRowModel(t, fallback) as RowModel<TFeatures, TData>,
      onAfterUpdate: skipFirstRun(() => t.autoResetPageIndex?.()),
    })
  }
}

/**
 * columnFilteringFeature without its per-row construction hook, which gives every row two empty maps when the core
 * row model is built (200k objects for 100k rows on every data change). The filtered row model above does not need
 * them; TanStack's own filtered model (the fallback) assigns them on every pass itself.
 */
const columnFilteringWithoutRowInit = {
  ...columnFilteringFeature,
  initRowInstanceData: undefined,
}

/**
 * Search and text filters at scale: TanStack's `includesString` lowercases every cell of every row on each keystroke.
 * The index lowercases a row's searchable text once and keeps it in an array indexed like `data` (a plain array read
 * per row and keystroke), backed by a cache per row object so a new `data` array that reuses row objects (a status
 * filter, one changed row) does not lowercase them again (rows are immutable, see `data`). Large tables build the
 * row text in idle time after mount (`prebuild`), so the first keystroke does not pay for it. The global filter tests
 * the whole row text once (TanStack calls the global filter function per column; later calls for the same row return
 * false, which gives the same result), and column text filters read cached cell text. Matching is identical to
 * `includesString` (lowercase "contains", empty values never match). Everything is rebuilt when the columns change
 * shape.
 */
function createTextIndex<T extends RowData>(
  columns: ColumnDef<T>[],
  latestColumns: () => ColumnDef<T>[]
) {
  const searchable = columns
    .map((c, i) => ({ c, i }))
    .filter(({ c }) => hasValue(c) && c.enableGlobalFilter !== false)
    .map(({ i }) => i)
  const indexById = new Map(columns.map((c, i) => [colId(c, i), i]))
  const byObject = new WeakMap<object, string>()
  let current: readonly T[] | null = null
  let rowTexts: (string | undefined)[] = []
  let cellTexts = new Map<number, (string | null | undefined)[]>()
  const lower = (value: unknown) =>
    value == null ? null : String(value).toLowerCase()
  const read = (i: number, original: T) =>
    valueOf(latestColumns()[i] ?? columns[i]!, original)
  const track = (data: readonly T[]) => {
    if (data !== current) {
      current = data
      rowTexts = new Array<string | undefined>(data.length)
      cellTexts = new Map()
    }
  }
  const buildRowText = (original: T) => {
    const key =
      typeof original === "object" && original !== null
        ? (original as object)
        : null
    let text = key ? byObject.get(key) : undefined
    if (text === undefined) {
      text = searchable
        .map((i) => lower(read(i, original)) ?? "")
        .join("\u0000")
      if (key) byObject.set(key, text)
    }
    return text
  }
  const dataOf = (row: AnyRow) =>
    (row as unknown as { table: { options: { data: readonly T[] } } }).table
      .options.data
  const rowText = (row: AnyRow) => {
    if (row.depth !== 0) return buildRowText(row.original)
    track(dataOf(row))
    return (rowTexts[row.index] ??= buildRowText(row.original))
  }
  const cellText = (row: AnyRow, columnId: string) => {
    const i = indexById.get(columnId)
    if (i === undefined) return null
    if (row.depth !== 0) return lower(read(i, row.original))
    track(dataOf(row))
    let texts = cellTexts.get(i)
    if (!texts)
      cellTexts.set(
        i,
        (texts = new Array<string | null | undefined>(rowTexts.length))
      )
    let text = texts[row.index]
    if (text === undefined)
      texts[row.index] = text = lower(read(i, row.original))
    return text
  }
  /** Builds every row's text in idle time (chunks of at most 4 ms, so input is never held up); returns a cancel function. */
  const prebuild = (data: readonly T[]) => {
    track(data)
    let next = 0
    let cancelled = false
    const hasIdle = typeof requestIdleCallback === "function"
    let handle: number | ReturnType<typeof setTimeout> = 0
    const schedule = (fn: (deadline?: IdleDeadline) => void) =>
      hasIdle ? requestIdleCallback(fn, { timeout: 2000 }) : setTimeout(fn, 16)
    const step = (deadline?: IdleDeadline) => {
      if (cancelled || current !== data) return
      const texts = rowTexts
      const until =
        performance.now() +
        Math.min(4, Math.max(1, deadline?.timeRemaining() ?? 4))
      while (next < data.length && performance.now() < until) {
        const end = Math.min(data.length, next + 250)
        for (; next < end; next++) texts[next] ??= buildRowText(data[next]!)
      }
      if (next < data.length) handle = schedule(step)
    }
    handle = schedule(step)
    return () => {
      cancelled = true
      if (hasIdle) cancelIdleCallback(handle as number)
      else clearTimeout(handle as ReturnType<typeof setTimeout>)
    }
  }
  const toNeedle = (value: unknown) => String(value).toLowerCase()
  let lastRow: unknown = null
  const globalFilterFn = Object.assign(
    (row: AnyRow, _columnId: string, needle: string) => {
      if (row === lastRow) return false // already tested against the whole row text
      lastRow = row
      return rowText(row).includes(needle)
    },
    {
      // Marks this function for the indexed filtered row model: one call per row answers for the whole row.
      wholeRow: true,
      // Called once per filter pass before any row is tested: start a new pass.
      resolveFilterValue: (value: unknown) => {
        lastRow = null
        return toNeedle(value)
      },
    }
  ) as AnyFilterFn
  const columnFilterFn = Object.assign(
    (row: AnyRow, columnId: string, needle: string) => {
      const text = cellText(row, columnId)
      return text !== null && text.includes(needle)
    },
    {
      resolveFilterValue: toNeedle,
      autoRemove: (value: unknown) =>
        value === undefined || value === null || value === "",
    }
  ) as AnyFilterFn
  return { globalFilterFn, columnFilterFn, prebuild }
}

/** Row count from which the search text is built in idle time after mount (below it, the first keystroke builds it). */
const PREBUILD_SEARCH_FROM = 2000

export interface FilteringProps {
  /** Controlled global filter text; omit to let the table own its search box. */
  globalFilter?: string
  /** Show the table's own search box (default true). */
  searchable?: boolean
}

const filteringFeatures = {
  columnFilteringFeature: columnFilteringWithoutRowInit,
  globalFilteringFeature,
  filteredRowModel: createIndexedFilteredRowModel(),
  filterFns: {
    includesString: filterFn_includesString,
    equalsString: filterFn_equalsString,
  },
}

interface FilteringShared {
  globalFilterFn: unknown
  prebuild: (data: never[]) => (() => void) | undefined
}

/** Filtering capability: global search box, per-column text/select filters, and the 100k-row search index. */
export const filtering: TableCapability<FilteringProps> = {
  id: "filtering",
  features: filteringFeatures,
  signature: (c) =>
    `${c.enableGlobalFilter === false ? 0 : 1}|${c.filter ?? ""}`,
  build: (columns, latest) => {
    const index = createTextIndex(columns, latest)
    return {
      column: (c) => ({
        enableGlobalFilter: hasValue(c) && c.enableGlobalFilter !== false,
        enableColumnFilter: Boolean(c.filter),
        filterFn: c.filter === "select" ? "equalsString" : index.columnFilterFn,
      }),
      options: {
        globalFilterFn: index.globalFilterFn,
        getColumnCanGlobalFilter: (column: {
          columnDef: { enableGlobalFilter?: boolean }
        }) => column.columnDef.enableGlobalFilter !== false,
      },
      shared: {
        globalFilterFn: index.globalFilterFn,
        prebuild: index.prebuild,
      } as FilteringShared,
    }
  },
  useSetup: ({ props, columns, data, shared }) => {
    const { globalFilter, searchable = true } = props as FilteringProps
    const { prebuild } = shared as FilteringShared
    const [ownFilter, setOwnFilter] = useState("")
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
    const filterText = globalFilter ?? ownFilter
    // The search box updates on every keystroke; filtering the rows follows as a deferred (interruptible) render, so
    // typing never waits for the row models. `searching` marks the table busy until the results catch up.
    const appliedFilter = useDeferredValue(filterText)
    const searching = appliedFilter !== filterText
    const searchUsed = searchable || globalFilter !== undefined
    useEffect(
      () =>
        searchUsed && data.length >= PREBUILD_SEARCH_FROM
          ? prebuild(data as never[])
          : undefined,
      [prebuild, data, searchUsed]
    )
    // A change to a column's `filterOptions` alone must refresh the select options: `shared` follows only the filter kind.
    const optionsKey = JSON.stringify(
      columns.map((c) =>
        c.filter === "select" && c.filterOptions
          ? c.filterOptions.map((o) => [o.value, o.label])
          : null
      )
    )
    const selectOptions = useMemo(
      () => {
        const out: Record<string, { value: string; label: string }[]> = {}
        columns.forEach((c, i) => {
          if (c.filter !== "select") return
          if (c.filterOptions) {
            out[colId(c, i)] = c.filterOptions
            return
          }
          const seen = new Set<string>()
          for (const row of data) {
            const v = valueOf(c, row as never)
            if (v != null && v !== "") seen.add(String(v))
            if (seen.size >= 100) break
          }
          out[colId(c, i)] = [...seen]
            .sort()
            .map((v) => ({ value: v, label: v }))
        })
        return out
      },
      // eslint-disable-next-line react-hooks/exhaustive-deps -- options follow the column shape and the data
      [shared, data, optionsKey]
    )
    return {
      state: { columnFilters, globalFilter: appliedFilter },
      options: {
        onColumnFiltersChange: setColumnFilters,
        onGlobalFilterChange: (u: unknown) =>
          setOwnFilter((prev) =>
            String(
              (typeof u === "function"
                ? (u as (p: string) => unknown)(prev)
                : u) ?? ""
            )
          ),
      },
      render: ({ table }) => {
        const showSearch = searchable && globalFilter === undefined
        const filterColumns = columns
          .map((c, i) => ({ c, i, id: colId(c, i) }))
          .filter(({ c }) => c.filter)
        if (!showSearch && filterColumns.length === 0)
          return { busy: searching }
        return {
          busy: searching,
          toolbar: (
            <>
              {showSearch ? (
                <div className="relative flex min-w-56 flex-1 items-center sm:max-w-xs">
                  <Search
                    aria-hidden
                    className="text-fg-subtle pointer-events-none absolute left-2.5 size-4"
                  />
                  <Input
                    type="search"
                    aria-label="Search rows"
                    value={ownFilter}
                    onChange={(e) => {
                      setOwnFilter(e.target.value)
                      table.setPageIndex?.(0)
                    }}
                    placeholder="Search…"
                    className="pl-8"
                  />
                </div>
              ) : null}
              {filterColumns.map(({ c, i, id }) => {
                const column = table.getColumn(id)
                const value =
                  (column?.getFilterValue() as string | undefined) ?? ""
                const ALL = "__all"
                const set = (v: string) => {
                  column?.setFilterValue(
                    v === "" || v === "__all" ? undefined : v
                  )
                  table.setPageIndex?.(0)
                }
                return c.filter === "select" ? (
                  <Select
                    key={id}
                    aria-label={`Filter by ${headerText(c, i)}`}
                    value={value || ALL}
                    onValueChange={set}
                    options={[
                      {
                        value: ALL,
                        label: `All ${headerText(c, i).toLowerCase()}`,
                      },
                      ...(selectOptions[id] ?? []),
                    ]}
                    className="w-44"
                  />
                ) : (
                  <Input
                    key={id}
                    type="search"
                    aria-label={`Filter by ${headerText(c, i)}`}
                    placeholder={headerText(c, i)}
                    value={value}
                    onChange={(e) => set(e.target.value)}
                    className="w-44"
                  />
                )
              })}
            </>
          ),
        }
      },
    }
  },
}
