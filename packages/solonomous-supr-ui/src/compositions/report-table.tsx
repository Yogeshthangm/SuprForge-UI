"use client"

import type { JSX, ReactNode } from "react"

import { Button } from "../components/button"
import { Card } from "../components/card"
import { DataTable, type ColumnDef } from "../components/data-table"
import { errorText } from "../lib/error-text"
import { EmptyState } from "./empty-state"
import { LoadProblem } from "./load-problem"
import { LoadingBlock } from "./loading-block"

/*
 * ReportTable: a DataTable on a card for rows read page by page from a server, with its loading, empty and error
 * states and a "Show more" button. From SuprOS (stock/report-parts).
 */

export function ReportTable<T extends object>(props: {
  label: string
  caption: string
  rows: T[]
  columns: ColumnDef<T>[]
  rowId: (row: T) => string
  pending: boolean
  /** What went wrong with the read; shown in place of the table when there are no rows. */
  error?: unknown
  onRetry: () => void
  emptyTitle: string
  emptyText: string
  hasMore: boolean
  loadingMore: boolean
  onMore: () => void
  emptyAction?: ReactNode
}): JSX.Element {
  if (props.error && props.rows.length === 0)
    return (
      <LoadProblem
        kind="error"
        message={errorText(props.error)}
        onRetry={props.onRetry}
      />
    )
  return (
    <Card variant="surface" className="overflow-x-auto">
      <DataTable<T>
        ariaLabel={props.label}
        caption={props.caption}
        data={props.pending ? [] : props.rows}
        columns={props.columns}
        getRowId={props.rowId}
        paginate={false}
        showRowCount={false}
        searchable={false}
        emptyMessage={
          props.pending ? (
            <div className="p-5">
              <LoadingBlock
                label={`Loading ${props.label.toLowerCase()}`}
                rows={5}
              />
            </div>
          ) : (
            <EmptyState
              variant="panel"
              title={props.emptyTitle}
              description={props.emptyText}
              action={props.emptyAction}
            />
          )
        }
        emptyPlacement="after"
      />
      {props.hasMore ? (
        <div className="border-border-subtle flex justify-center border-t px-5 py-3">
          <Button
            variant="outline"
            padding="wide"
            loading={props.loadingMore}
            onClick={props.onMore}
          >
            Show more
          </Button>
        </div>
      ) : null}
    </Card>
  )
}
