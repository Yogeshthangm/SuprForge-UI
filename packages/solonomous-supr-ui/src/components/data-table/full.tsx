"use client"
import type { RowData } from "@tanstack/react-table"

import { DataTableCore } from "./core"
import { filtering, type FilteringProps } from "./filtering"
import { pagination, type PaginationProps } from "./pagination"
import { selection, type SelectionProps } from "./selection"
import { sorting, type SortingProps } from "./sorting"
import type { DataTableCoreProps } from "./types"
import { virtual, type VirtualProps } from "./virtual"

export type { ColumnDef } from "./types"

export interface DataTableProps<T>
  extends
    DataTableCoreProps<T>,
    SortingProps,
    FilteringProps,
    PaginationProps,
    VirtualProps {
  selectable?: boolean
  /** Receives EVERY selected row of the full data set (not only the current page). */
  bulkActions?: SelectionProps<T>["bulkActions"]
  getRowLabel?: SelectionProps<T>["getRowLabel"]
}

// Module scope and stable: the full capability set, in the order the classic DataTable composed them.
const FULL = [sorting, filtering, pagination, selection, virtual] as const

/**
 * The full data table: sorting, search and column filters, pagination, row selection with bulk actions, and the
 * virtualized body for large data, every capability composed over the core table. Products that need less import
 * `data-table/core` and only the capabilities they use (see CONTRACT.md); this component and its props are the
 * compatible composition API.
 */
export function DataTable<T extends RowData>(props: DataTableProps<T>) {
  return <DataTableCore<T, typeof FULL> {...props} capabilities={FULL} />
}
