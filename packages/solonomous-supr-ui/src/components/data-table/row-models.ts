import {
  constructRow,
  createCoreRowModel,
  makeObjectMap,
  skipFirstRun,
  tableMemo,
  type Row,
  type RowModel,
  type RowData,
  type Table,
  type TableFeatures,
} from "@tanstack/react-table"

import type { ColumnDef } from "./types"

// Shared row-model plumbing of the data table (no capability code): the core row model and the helpers every
// capability module imports.

export type AnyRow = Row<any, any> // eslint-disable-line @typescript-eslint/no-explicit-any -- internal row-model plumbing

export function colId<T>(c: ColumnDef<T>, i: number) {
  return c.id ?? c.accessorKey ?? `col-${i}`
}
/** The plain-text name of a column: `headerLabel`, else a string `header`, else the column id. */
export function headerText<T>(c: ColumnDef<T>, i = 0): string {
  return (
    c.headerLabel ?? (typeof c.header === "string" ? c.header : colId(c, i))
  )
}
export function valueOf<T>(c: ColumnDef<T>, row: T): unknown {
  if (c.accessorFn) return c.accessorFn(row)
  if (c.accessorKey) return row[c.accessorKey]
  return undefined
}
export function hasValue<T>(c: ColumnDef<T>) {
  return Boolean(c.accessorKey || c.accessorFn)
}

/** Memo of the last call only, held outside React state (see the selection memos in DataTable). */
export function lastCallMemo<A extends unknown[], R>(
  fn: (...args: A) => R
): (...args: A) => R {
  let lastArgs: A | undefined
  let last: R
  return (...args: A) => {
    if (
      !lastArgs ||
      args.length !== lastArgs.length ||
      args.some((a, i) => a !== lastArgs![i])
    ) {
      lastArgs = args
      last = fn(...args)
    }
    return last!
  }
}

/**
 * A row model whose `rowsById` is built on first read. The row models below forward it lazily, so the 100k-entry id
 * map is built only when something reads it (`table.getRow`, row selection), not on every data change or keystroke.
 */
/* eslint-disable @typescript-eslint/no-explicit-any -- see AnyRow (the signature wraps over several lines) */
export function withLazyRowsById(
  rows: AnyRow[],
  flatRows: AnyRow[],
  build: () => Record<string, AnyRow>
): RowModel<any, any> {
  /* eslint-enable @typescript-eslint/no-explicit-any */
  let byId: Record<string, AnyRow> | undefined
  return {
    rows,
    flatRows,
    get rowsById() {
      return (byId ??= build())
    },
  } as RowModel<any, any> // eslint-disable-line @typescript-eslint/no-explicit-any -- see AnyRow
}

interface CoreTable {
  options: { data: readonly unknown[]; columns: unknown; getSubRows?: unknown }
  getRowId(original: unknown, index: number, parent?: AnyRow): string
  autoResetExpanded?: () => void
  autoResetPageIndex?: () => void
  autoResetSorting?: () => void
  autoResetCellSelection?: () => void
}

/**
 * Drop-in for `createCoreRowModel()` (same slot, memoised on `data`, same auto resets) for flat data: a row whose
 * object, index and id are unchanged keeps its Row instance from the previous build (TanStack rebuilds all 100k rows
 * when one row changes, e.g. a bulk action or undo), and the id map is built on first read. Row caches stay valid
 * because a row's values depend only on its object and index; nothing is reused when the columns change. Nested data
 * (`getSubRows`) uses TanStack's own core row model.
 */
export function createReusingCoreRowModel<
  TFeatures extends TableFeatures,
  TData extends RowData,
>(): (table: Table<TFeatures, TData>) => () => RowModel<TFeatures, TData> {
  const tanstackCore = createCoreRowModel<TFeatures, TData>()
  return (table) => {
    const fallback = tanstackCore(table)
    const t = table as unknown as CoreTable
    let previous: { rows: AnyRow[]; columns: unknown } | null = null
    return tableMemo({
      feature: "coreRowModelsFeature",
      table,
      fnName: "table.getCoreRowModel",
      memoDeps: () => [t.options.data],
      fn: () => {
        if (t.options.getSubRows) {
          previous = null
          return fallback()
        }
        const data = t.options.data
        const reuse =
          previous && previous.columns === t.options.columns
            ? previous.rows
            : null
        const rows = new Array<AnyRow>(data.length)
        for (let i = 0; i < data.length; i++) {
          const original = data[i]
          const id = t.getRowId(original, i, undefined)
          const prev = reuse?.[i]
          rows[i] =
            prev !== undefined && prev.original === original && prev.id === id
              ? prev
              : (constructRow(
                  table,
                  id,
                  original as TData,
                  i,
                  0,
                  undefined,
                  undefined
                ) as unknown as AnyRow)
        }
        previous = { rows, columns: t.options.columns }
        return withLazyRowsById(rows, rows.slice(), () => {
          const byId = makeObjectMap<AnyRow>()
          for (let i = 0; i < rows.length; i++) byId[rows[i]!.id] = rows[i]!
          return byId
        }) as RowModel<TFeatures, TData>
      },
      onAfterUpdate: skipFirstRun(() => {
        t.autoResetExpanded?.()
        t.autoResetPageIndex?.()
        t.autoResetSorting?.()
        t.autoResetCellSelection?.()
      }),
    })
  }
}
