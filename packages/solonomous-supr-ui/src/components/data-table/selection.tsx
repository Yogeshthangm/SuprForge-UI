"use client"
import {
  rowSelectionFeature,
  type RowData,
  type RowModel,
  type RowSelectionState,
} from "@tanstack/react-table"
import { useState, type ReactNode } from "react"

import { Button } from "../button"
import { Checkbox } from "../checkbox"
import type { TableCapability } from "./core"
import { hasValue, lastCallMemo, valueOf, type AnyRow } from "./row-models"

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- feature-set agnostic row model
type AnyModel<T extends RowData = any> = RowModel<any, T>

/**
 * Every selected row of the full data set in data order: what `table.getSelectedRowModel()` returns for flat rows,
 * as one walk with a plain property read per row (TanStack's walk does an own-property check per row and builds a
 * row model with an id map).
 */
function selectedOriginals<T extends RowData>(
  core: AnyModel<T>,
  selection: RowSelectionState
): T[] {
  // "Has any key" without listing up to 100k keys.
  for (const _ in selection) return collectSelected(core, selection)
  return []
}
function collectSelected<T extends RowData>(
  core: AnyModel<T>,
  selection: RowSelectionState
): T[] {
  const rows = core.rows
  const out: T[] = []
  for (let i = 0; i < rows.length; i++)
    if (selection[rows[i]!.id] === true) out.push(rows[i]!.original)
  return out
}

/** "Select {label}", with the row's position appended when another rendered row has the same label. */
export function checkboxLabels(
  entries: { id: string; label: string; position: number }[]
) {
  const counts = new Map<string, number>()
  for (const e of entries) counts.set(e.label, (counts.get(e.label) ?? 0) + 1)
  const out = new Map<string, string>()
  for (const e of entries)
    out.set(
      e.id,
      (counts.get(e.label) ?? 0) > 1
        ? `Select ${e.label}, row ${e.position}`
        : `Select ${e.label}`
    )
  return out
}

export interface SelectionProps<T = unknown> {
  selectable?: boolean
  /** Receives EVERY selected row of the full data set (not only the current page). */
  bulkActions?: (rows: T[]) => ReactNode
  /**
   * Accessible name of a row for its checkbox ("Select {label}"). Default: the first value column's value. When two
   * rendered rows share a label, each gets its position in the current order ("Select Asha Rao, row 12") so every
   * checkbox name is unique.
   */
  getRowLabel?: (row: T) => string
}

/** Selection capability: row checkboxes, select-all (page, or every match when virtualized) and the bulk-action bar. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- the row type is the table's, not the capability's
export const selection: TableCapability<SelectionProps<any>> = {
  id: "selection",
  features: { rowSelectionFeature },
  useSetup: ({ props, columns, virtual }) => {
    const {
      selectable = false,
      bulkActions,
      getRowLabel,
    } = props as SelectionProps
    const [rowSelection, setRowSelection] = useState<RowSelectionState>({})
    // Memoised outside React state: hook dependencies would keep the previous row model (100k rows) alive in the
    // alternate fiber after every data change.
    const [memo] = useState(() => ({
      selected: lastCallMemo(
        (model: AnyModel, selected: RowSelectionState, on: boolean) =>
          on ? selectedOriginals(model, selected) : []
      ),
      // table.getIsAllRowsSelected() for flat, all-selectable rows, without an own-property check per row; every
      // filtered row selected needs at least that many selected rows, so most states skip the walk.
      allSelected: lastCallMemo(
        (
          model: AnyModel,
          all: AnyModel,
          selected: RowSelectionState,
          selectedCount: number
        ) => {
          if (model.rows.length === 0 || selectedCount < model.rows.length)
            return false
          if (model === all) return selectedCount === all.rows.length // unfiltered: the selected count says it
          for (let i = 0; i < model.flatRows.length; i++)
            if (selected[model.flatRows[i]!.id] !== true) return false
          return true
        }
      ),
    }))
    const firstValueCol = columns.find(hasValue)
    const rowLabel = (row: AnyRow) =>
      getRowLabel
        ? getRowLabel(row.original)
        : firstValueCol
          ? String(
              valueOf(firstValueCol, row.original as never) ??
                `row ${row.index + 1}`
            )
          : `row ${row.index + 1}`

    return {
      state: { rowSelection },
      options: {
        onRowSelectionChange: setRowSelection,
        enableRowSelection: selectable,
      },
      render: ({ table, rows }) => {
        if (!selectable) return {}
        const core = table.getCoreRowModel() as AnyModel
        // The matching rows (filtered; every row when the table has no filtering).
        const filtered = (
          typeof table.getFilteredRowModel === "function"
            ? table.getFilteredRowModel()
            : core
        ) as AnyModel
        const filteredCount = filtered.rows.length
        const selectedRows = memo.selected(core, rowSelection, selectable)
        const allFilteredSelected = memo.allSelected(
          filtered,
          core,
          rowSelection,
          selectedRows.length
        )
        /**
         * table.toggleAllRowsSelected(on) for "select all matching rows" (every filtered row; flat, all selectable
         * rows): the same resulting selection, built without a selectability check and subtree cache per row, and
         * clearing without copying and deleting 100k keys when every row is matching.
         */
        const toggleAllMatching = (on: boolean) => {
          const matching = filtered.flatRows
          setRowSelection((old) => {
            if (!on && matching.length === core.flatRows.length) {
              const kept: RowSelectionState = {}
              for (const id of Object.keys(old))
                if (!core.rowsById[id]) kept[id] = old[id]! // ids of rows no longer in the data
              return kept
            }
            const next: RowSelectionState = { ...old }
            if (on)
              for (let i = 0; i < matching.length; i++)
                next[matching[i]!.id] = true
            else
              for (let i = 0; i < matching.length; i++)
                delete next[matching[i]!.id]
            return next
          })
        }
        const pageAll =
          rows.length > 0 &&
          (virtual ? allFilteredSelected : table.getIsAllPageRowsSelected())
        const pageSome =
          !pageAll &&
          (virtual
            ? table.getIsSomeRowsSelected()
            : table.getIsSomePageRowsSelected())
        return {
          headLead: (
            <th
              scope="col"
              role={virtual ? "columnheader" : undefined}
              className="w-10 px-3 py-2 align-middle"
            >
              <Checkbox
                aria-label={
                  virtual
                    ? "Select all matching rows"
                    : "Select all rows on this page"
                }
                checked={pageAll}
                indeterminate={pageSome}
                onCheckedChange={(on) =>
                  virtual
                    ? toggleAllMatching(on)
                    : table.toggleAllPageRowsSelected(on)
                }
              />
            </th>
          ),
          rowLead: (row, label) => (
            <td
              role={virtual ? "cell" : undefined}
              className="w-10 px-3 py-2 align-middle"
            >
              <Checkbox
                aria-label={label ?? `Select ${rowLabel(row)}`}
                checked={row.getIsSelected()}
                onCheckedChange={(on) => row.toggleSelected(on)}
              />
            </td>
          ),
          labelRows: (entries) =>
            checkboxLabels(
              entries.map((e) => ({
                id: e.row.id,
                label: rowLabel(e.row),
                position: e.position,
              }))
            ),
          rowAttrs: (row) => {
            const on = row.getIsSelected() || undefined
            return virtual
              ? { "data-selected": on, "aria-selected": on }
              : { "data-selected": on }
          },
          above:
            selectedRows.length > 0 ? (
              <div
                role="region"
                aria-label="Bulk actions"
                className="rounded-control bg-accent-soft flex flex-wrap items-center gap-3 border border-border px-3 py-2 text-sm"
              >
                <span className="text-fg font-medium" aria-live="polite">
                  {selectedRows.length} selected
                </span>
                {!allFilteredSelected && filteredCount > selectedRows.length ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => toggleAllMatching(true)}
                  >
                    Select all {filteredCount} matching rows
                  </Button>
                ) : null}
                <div className="flex flex-wrap items-center gap-2">
                  {bulkActions?.(selectedRows)}
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => table.resetRowSelection(true)}
                  className="text-fg-muted ml-auto"
                >
                  Clear selection
                </Button>
              </div>
            ) : null,
        }
      },
    }
  },
}
