import type { ReactNode } from "react"

/**
 * Column definition (v8-style shape, so feature code reads naturally): `accessorKey` or `accessorFn` gives the value,
 * `cell` renders it. Exported as `ColumnDef<T>` from this library (the app never imports TanStack directly); the
 * table maps it to a TanStack Table v9 column.
 */
export interface ColumnDef<T> {
  id?: string
  accessorKey?: keyof T & string
  accessorFn?: (row: T) => unknown
  /** The header content: text, or a node (for example an `sr-only` label). Give a node column a `headerLabel` when it can sort or filter. */
  header: ReactNode
  /** Plain-text name of the column for sort buttons, filter controls and ARIA. Default: `header` when it is a string, else the column id. */
  headerLabel?: string
  cell?: (ctx: { row: { original: T }; getValue: () => unknown }) => ReactNode
  /** Sorting capability: set `false` to make a value column unsortable (default: sortable). */
  enableSorting?: boolean
  /** Filtering capability: include this column in the global search (default: true for accessor columns). */
  enableGlobalFilter?: boolean
  /** Filtering capability: per-column filter control in the toolbar: `text` (contains) or `select` (one value; options from the data or `filterOptions`). */
  filter?: "text" | "select"
  filterOptions?: { value: string; label: string }[]
  align?: "left" | "right"
  /** Fixed width in px (used by the virtualized body; a hint for the paged table). */
  width?: number
  /** Classes for the header cell and the body cells. */
  className?: string
  /** Classes for the header cell only (after `className`). */
  headerClassName?: string
  /** Classes for the body cells only (after `className`). */
  cellClassName?: string
}

/** One sort: a column id and its direction. The state a server-driven table hands back to the screen. */
export interface DataTableSort {
  id: string
  desc: boolean
}

/** Props of the capability-free core table (see `core.tsx`). Capabilities add their own props (each module exports them). */
export interface DataTableCoreProps<T> {
  columns: ColumnDef<T>[]
  /**
   * Rows, treated as immutable: to change a row, pass a new array with a new object for that row (the usual React
   * contract). The search index caches each row object's lowercase text, so an object mutated in place keeps its
   * old search text.
   */
  data: T[]
  toolbar?: ReactNode
  /** Stable row id (strongly recommended: selection is keyed by it). Default: the row index. */
  getRowId?: (row: T, index: number) => string
  caption?: string
  /**
   * Shown when there are no rows; the header row stays. By default it is drawn in one body row; with
   * `emptyPlacement="after"` it is drawn right after the table, inside its wrapper. A node is allowed (a link, an
   * action, an `EmptyState variant="panel"`).
   */
  emptyMessage?: ReactNode
  /**
   * Where `emptyMessage` is drawn when there are no rows. `body` (default): in one body row of the table. `after`: the
   * table keeps its header and has no body rows, and `emptyMessage` is a sibling right after the `<table>` inside the
   * table's own wrapper (the old ui-v1 `DataTable empty`). Not applied to `virtualized` tables.
   */
  emptyPlacement?: "body" | "after"
  /** Accessible name of the table when there is no visible caption (`aria-label` on the table). `caption` is unchanged. */
  ariaLabel?: string
  /** Show the "N rows" line under the table (default true; false when `paginate={false}`). The pagination nav is separate. */
  showRowCount?: boolean
  /** Click or Enter on a row. Rows get `tabIndex=0` and `cursor-pointer` only when this is set. Controls inside a row keep their own clicks and keys. */
  onRowClick?: (row: T) => void
  className?: string
  /**
   * Tints a row that needs attention: `danger` is the theme's soft danger fill at low strength. Colour alone says
   * nothing to many people, so the row's own cells must also say what is wrong, in words.
   */
  rowTone?: (row: T) => "danger" | undefined
  /**
   * Row density. `comfortable` (default) is the pack table. `compact` is the SuprWorks thread table: tighter row
   * padding, 13 px text, a plain muted header (no uppercase), row lines, and no row hover.
   */
  density?: "comfortable" | "compact"
}
