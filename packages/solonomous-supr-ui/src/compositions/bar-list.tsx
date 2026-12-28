"use client"

import type { JSX, ReactNode } from "react"

import { Button } from "../components/button"
import { Progress } from "../components/progress"
import { cn } from "../lib/cn"

/*
 * BarList: a ranked list where a bar repeats each row's value for the eye, so no figure depends on colour or on
 * pointing at a bar. From SuprOS (erp-shared/money-charts, MoneyBars), with `format` in place of rupees.
 */

export type BarListRow = {
  key: string
  label: string
  value: number
  count?: number
  hint?: string
}

const ROW =
  "flex w-full flex-col gap-1 rounded-control px-2 py-1.5 text-left text-sm"

function BarBody({
  row,
  largest,
  format,
}: {
  row: BarListRow
  largest: number
  format: (value: number) => string
}) {
  return (
    <>
      <span className="flex justify-between gap-2">
        <span className="text-fg min-w-0 break-words">
          {row.label}
          {row.hint ? (
            <span className="text-fg-muted block text-xs">{row.hint}</span>
          ) : null}
        </span>
        <span className="shrink-0 font-medium">
          <span className="tabular-nums">{format(row.value)}</span>
          {row.count !== undefined ? (
            <span className="text-fg-muted ms-1.5 text-xs font-normal tabular-nums">
              · {row.count}
            </span>
          ) : null}
        </span>
      </span>
      {/* The bar repeats the value for the eye: its length is the row's share of the largest row. */}
      <span aria-hidden="true" className="block">
        <Progress value={Math.max(0, row.value)} max={largest} />
      </span>
    </>
  )
}

/** A ranked list of amounts: each row has its label, its value through `format`, its count when given, and a bar whose
 *  length is its share of the largest row. The first `limit` rows (default 8) are shown. With `onSelect`, a row
 *  that `canSelect` allows is the kit Button with `aria-pressed`. With no rows, `empty` is shown. */
export function BarList(props: {
  title: string
  rows: readonly BarListRow[]
  empty: ReactNode
  /** Prints a value (money, hours, a count). Default: the plain number. */
  format?: (value: number) => string
  onSelect?: (key: string) => void
  selected?: string
  canSelect?: (row: BarListRow) => boolean
  limit?: number
}): JSX.Element {
  const {
    title,
    rows,
    empty,
    format = String,
    onSelect,
    selected,
    canSelect = () => true,
    limit = 8,
  } = props
  const shown = rows.slice(0, limit)
  const largest = Math.max(1, ...shown.map((r) => r.value))
  return (
    <figure className="m-0 flex min-w-0 flex-col gap-3">
      <figcaption className="text-fg font-semibold">{title}</figcaption>
      {shown.length === 0 ? (
        <p className="text-fg-muted text-sm">{empty}</p>
      ) : (
        <ul aria-label={title} className="flex flex-col gap-1">
          {shown.map((row) => (
            <li key={row.key}>
              {onSelect && canSelect(row) ? (
                // The kit Button with the row's own look (`unstyled`: the classes below are the whole look).
                <Button
                  variant="unstyled"
                  aria-pressed={selected === row.key}
                  onClick={() => onSelect(row.key)}
                  className={cn(
                    ROW,
                    "hover:bg-surface-2 outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    selected === row.key &&
                      "bg-surface-2 ring-border-strong ring-1"
                  )}
                >
                  <BarBody row={row} largest={largest} format={format} />
                </Button>
              ) : (
                <div className={ROW}>
                  <BarBody row={row} largest={largest} format={format} />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </figure>
  )
}
