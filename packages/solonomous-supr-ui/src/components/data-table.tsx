"use client"
// Compatibility entry: the full data table (every capability). The capability-split modules live in `./data-table/`
// (`core`, `sorting`, `filtering`, `pagination`, `selection`, `virtual`, `full`); import those for a lighter table.
export { DataTable } from "./data-table/full"
export type { ColumnDef, DataTableProps } from "./data-table/full"
