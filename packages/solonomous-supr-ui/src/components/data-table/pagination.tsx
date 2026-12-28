"use client"
import {
  createPaginatedRowModel,
  rowPaginationFeature,
  tableMemo,
  type PaginationState,
  type RowModel,
  type RowData,
  type Table,
  type TableFeatures,
} from "@tanstack/react-table"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { useState } from "react"

import { PAGER_GEOMETRY, TokenIconButton } from "../button"
import { withLazyRowsById, type AnyRow } from "./row-models"
import type { TableCapability } from "./core"

interface PageTable {
  atoms: {
    pagination?: { get(): PaginationState | undefined }
    expanded?: { get(): unknown }
  }
  options: { paginateExpandedRows?: boolean }
  getPrePaginatedRowModel(): RowModel<any, any> // eslint-disable-line @typescript-eslint/no-explicit-any -- see AnyRow
  _expandRows?: unknown
}

/**
 * Drop-in for `createPaginatedRowModel()` (same slot and memo dependencies) for flat rows: the page slice and its flat
 * rows exactly as TanStack builds them, with the full id map forwarded lazily instead of read eagerly (TanStack's
 * version reads it, which forces the core and filtered models to build a 100k-entry map after every data change).
 * Nested rows and the row-expanding feature use TanStack's own algorithm.
 */
function createLazyPaginatedRowModel<
  TFeatures extends TableFeatures,
  TData extends RowData,
>(): (table: Table<TFeatures, TData>) => () => RowModel<TFeatures, TData> {
  const tanstackPaginated = createPaginatedRowModel<TFeatures, TData>()
  return (table) => {
    const fallback = tanstackPaginated(table)
    const t = table as unknown as PageTable
    return tableMemo({
      feature: "rowPaginationFeature",
      table,
      fnName: "table.getPaginatedRowModel",
      memoDeps: () => [
        t.getPrePaginatedRowModel(),
        t.atoms.pagination?.get(),
        !t.options.paginateExpandedRows ? t.atoms.expanded?.get() : undefined,
      ],
      fn: () => {
        const pre = t.getPrePaginatedRowModel()
        if (!pre.rows.length) return pre as RowModel<TFeatures, TData>
        if (t._expandRows) return fallback()
        const { pageSize, pageIndex } = t.atoms.pagination?.get() ?? {
          pageIndex: 0,
          pageSize: 10,
        }
        const rows =
          pageSize !== Infinity || pageIndex !== 0
            ? (pre.rows as AnyRow[]).slice(
                pageSize * pageIndex,
                pageSize * pageIndex + pageSize
              )
            : (pre.rows as AnyRow[])
        const flatRows: AnyRow[] = []
        const seen = new Set<string>()
        for (const row of rows) {
          if (row.subRows.length) return fallback()
          if (!seen.has(row.id)) {
            seen.add(row.id)
            flatRows.push(row)
          }
        }
        return withLazyRowsById(rows, flatRows, () => pre.rowsById) as RowModel<
          TFeatures,
          TData
        >
      },
    })
  }
}

export interface PaginationProps {
  /** Rows per page (default 10). */
  pageSize?: number
  /**
   * Page the rows in the browser (default true). `false`: every row is shown, with no pager and no row-count line, for
   * a list a server pages (the app shows its own `ListPagination`).
   */
  paginate?: boolean
}

const paginationFeatures = {
  rowPaginationFeature,
  paginatedRowModel: createLazyPaginatedRowModel(),
}

/** Pagination capability: pages of `pageSize` rows with a status line and previous/next buttons. */
export const pagination: TableCapability<PaginationProps> = {
  id: "pagination",
  features: paginationFeatures,
  useSetup: ({ props, virtual }) => {
    const pageSize = (props as PaginationProps).pageSize ?? 10
    const paged = (props as PaginationProps).paginate !== false
    const [page, setPage] = useState<PaginationState>({
      pageIndex: 0,
      pageSize,
    })
    return {
      state: { pagination: { ...page, pageSize } },
      options: {
        onPaginationChange: setPage,
        // Not paged: the page model is every row (no hidden internal page of 10 for select-all to stop at).
        ...(paged ? {} : { manualPagination: true }),
      },
      // Virtualized: every filtered + sorted row (the pre-paginated model; no 100k-row page is built).
      rows: (table) =>
        virtual || !paged
          ? table.getPrePaginatedRowModel().rows
          : table.getRowModel().rows,
      render: ({ table, total }) => {
        if (virtual || !paged) return {}
        const pageCount = Math.max(1, table.getPageCount())
        const pageIndex = Math.min(page.pageIndex, pageCount - 1)
        return {
          positionOffset: pageIndex * pageSize,
          summary:
            total === 0
              ? "0 rows"
              : `${pageIndex * pageSize + 1}–${Math.min(total, (pageIndex + 1) * pageSize)} of ${total}`,
          nav: (
            <nav aria-label="Pagination" className="flex items-center gap-1">
              <TokenIconButton
                label="Previous page"
                variant="outline"
                size="sm"
                geometry={PAGER_GEOMETRY}
                disabled={!table.getCanPreviousPage()}
                onClick={() => table.previousPage()}
              >
                <ChevronLeft aria-hidden />
              </TokenIconButton>
              <span className="px-2 tabular-nums">
                Page {pageIndex + 1} of {pageCount}
              </span>
              <TokenIconButton
                label="Next page"
                variant="outline"
                size="sm"
                geometry={PAGER_GEOMETRY}
                disabled={!table.getCanNextPage()}
                onClick={() => table.nextPage()}
              >
                <ChevronRight aria-hidden />
              </TokenIconButton>
            </nav>
          ),
        }
      },
    }
  },
}
