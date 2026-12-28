import type { JSX, ReactNode } from "react"

import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/table"
import { EmptyState } from "./empty-state"

/*
 * MatrixTable: one row per item and one column per stage (projects by phase, people by skill). A real table, so it is
 * read row by row, and its row headers stay in view while the stages scroll sideways. To drag cards between columns use
 * Board. From SuprOS (erp-shared/board).
 */

export type MatrixColumn = { key: string; label: ReactNode }
export type MatrixRow = { key: string; header: ReactNode; flags?: ReactNode }

/** The row-header column stays in view while the stages scroll sideways. */
const STICKY = "sticky left-0 z-10"
/** The sticky row header is opaque (the surface), and paints the row hover over it when its row is hovered. */
const STICKY_ROW_FILL =
  "bg-surface group-hover:[background-image:linear-gradient(var(--sf-table-row-hover,var(--sf-surface-2)),var(--sf-table-row-hover,var(--sf-surface-2)))]"
/** The header's fill is a token that a theme may leave transparent (SuprWorks), so the sticky header cell paints the
 *  header fill over the surface: the stages scrolling under it never show through. */
const STICKY_HEAD_FILL =
  "bg-surface [background-image:linear-gradient(var(--sf-table-head-bg,var(--sf-surface-2)),var(--sf-table-head-bg,var(--sf-surface-2)))]"

/** One row per item and one column per stage, as a real table. `caption` is its caption. `firstColumn` heads the
 *  row-header column, which stays in view while the stages scroll sideways; the scrolling frame takes focus.
 *  `renderCell` gives the cell of a row and a stage. With no rows, `empty` is shown in place of the table. */
export function MatrixTable(props: {
  caption: string
  firstColumn: ReactNode
  columns: readonly MatrixColumn[]
  rows: readonly MatrixRow[]
  renderCell: (row: MatrixRow, column: MatrixColumn) => ReactNode
  empty?: string
}): JSX.Element {
  const { caption, firstColumn, columns, rows, renderCell, empty } = props
  if (rows.length === 0) {
    return <EmptyState variant="panel" title={empty ?? "Nothing to show yet"} />
  }
  return (
    <Table scrollLabel={caption}>
      <TableCaption>{caption}</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead
            scope="col"
            className={`${STICKY} ${STICKY_HEAD_FILL} min-w-56`}
          >
            {firstColumn}
          </TableHead>
          {columns.map((c) => (
            <TableHead
              key={c.key}
              scope="col"
              className="min-w-32 whitespace-nowrap"
            >
              {c.label}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((r) => (
          <TableRow key={r.key} className="group align-top">
            <TableHead
              scope="row"
              className={`${STICKY} ${STICKY_ROW_FILL} text-left`}
            >
              <div className="flex flex-col gap-1">
                {r.header}
                {r.flags ? (
                  <div className="flex flex-wrap gap-1">{r.flags}</div>
                ) : null}
              </div>
            </TableHead>
            {columns.map((c) => (
              <TableCell key={c.key}>{renderCell(r, c)}</TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
