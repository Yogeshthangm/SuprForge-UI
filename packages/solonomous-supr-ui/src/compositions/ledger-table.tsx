import type { JSX, ReactNode } from "react"

import { Badge } from "../components/badge"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/table"

/*
 * LedgerTable: rows in groups, with a subtotal per group and a grand total. A real table drawn with the kit's Table: a
 * body per group, the group heading and the subtotal as row headers, the total in the footer. The caller gives every
 * cell, already printed; nothing is added up here. From SuprOS (erp-shared/ledger-table).
 */

/** A row status's tone, as on the kit Badge. */
export type LedgerTone = "neutral" | "info" | "success" | "warning" | "danger"
export type LedgerColumn = { key: string; label: string; numeric?: boolean }
export type LedgerRow = {
  key: string
  label: ReactNode
  cells: Readonly<Record<string, ReactNode>>
  status?: { label: string; tone: LedgerTone }
}
export type LedgerGroup = {
  key: string
  label?: ReactNode
  rows: readonly LedgerRow[]
  subtotal?: Readonly<Record<string, ReactNode>>
}

/** The grand-total row's strong line above it. On the cells: in the collapsed border model the wider line wins over
 *  the row's own line. */
const TOTAL_LINE = "[&>*]:border-t-2 [&>*]:border-border-strong"

/** A grouped table: a group heading row, its rows, its subtotal row; one grand-total row at the foot.
 *  Numeric columns are right-aligned in `tabular-nums`. A row's status is said in words in a last "Status" column
 *  (the tone only colours it); `showStatus={false}` leaves that column out. */
export function LedgerTable(props: {
  caption: string
  firstColumn: string
  columns: readonly LedgerColumn[]
  groups: readonly LedgerGroup[]
  total?: Readonly<Record<string, ReactNode>>
  showStatus?: boolean
}): JSX.Element {
  const {
    caption,
    firstColumn,
    columns,
    groups,
    total,
    showStatus = true,
  } = props
  const span = 1 + columns.length + (showStatus ? 1 : 0)
  return (
    <Table scrollLabel={caption}>
      <TableCaption>{caption}</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead scope="col">{firstColumn}</TableHead>
          {columns.map((c) => (
            <TableHead
              key={c.key}
              scope="col"
              numeric={c.numeric}
              className="whitespace-nowrap"
            >
              {c.label}
            </TableHead>
          ))}
          {showStatus ? <TableHead scope="col">Status</TableHead> : null}
        </TableRow>
      </TableHeader>
      {groups.map((g) => (
        <TableBody key={g.key}>
          {g.label ? (
            <TableRow className="bg-surface-2">
              <TableHead
                scope="rowgroup"
                colSpan={span}
                className="text-fg-muted text-left text-xs font-semibold tracking-wide uppercase"
              >
                {g.label}
              </TableHead>
            </TableRow>
          ) : null}
          {g.rows.map((r) => (
            <TableRow key={r.key}>
              <TableHead scope="row" className="text-left font-medium">
                {r.label}
              </TableHead>
              {columns.map((c) => (
                <TableCell
                  key={c.key}
                  numeric={c.numeric}
                  className="whitespace-nowrap"
                >
                  {r.cells[c.key] ?? "—"}
                </TableCell>
              ))}
              {showStatus ? (
                <TableCell className="whitespace-nowrap">
                  {r.status ? (
                    <Badge tone={r.status.tone}>{r.status.label}</Badge>
                  ) : null}
                </TableCell>
              ) : null}
            </TableRow>
          ))}
          {g.subtotal ? (
            <TableRow className="bg-surface-2 font-semibold">
              <TableHead scope="row" className="text-fg-muted text-left">
                Subtotal
              </TableHead>
              {columns.map((c) => (
                <TableCell
                  key={c.key}
                  numeric={c.numeric}
                  className="whitespace-nowrap"
                >
                  {g.subtotal?.[c.key] ?? ""}
                </TableCell>
              ))}
              {showStatus ? <TableCell /> : null}
            </TableRow>
          ) : null}
        </TableBody>
      ))}
      {total ? (
        <TableFooter>
          <TableRow className={`bg-surface-2 font-semibold ${TOTAL_LINE}`}>
            <TableHead scope="row" className="text-left">
              Total
            </TableHead>
            {columns.map((c) => (
              <TableCell
                key={c.key}
                numeric={c.numeric}
                className="whitespace-nowrap"
              >
                {total[c.key] ?? ""}
              </TableCell>
            ))}
            {showStatus ? <TableCell /> : null}
          </TableRow>
        </TableFooter>
      ) : null}
    </Table>
  )
}
