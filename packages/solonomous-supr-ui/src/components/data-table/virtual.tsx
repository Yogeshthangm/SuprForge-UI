"use client"

import { useVirtualizer } from "@tanstack/react-virtual"
import { useCallback, useRef, useState, type CSSProperties } from "react"

import { cn } from "../../lib/cn"
import { lastCallMemo, type AnyRow } from "./row-models"
import type { BodyArgs, TableCapability } from "./core"

/**
 * Virtualized body (@tanstack/react-virtual over the FINAL row model, per the TanStack Table v9 guidance). The table
 * keeps explicit ARIA table roles because `display: grid` on table elements can drop native table semantics;
 * aria-rowcount counts header + every filtered row, aria-rowindex is each row's position (header = 1).
 */
function VirtualBody({
  rows,
  renderCells,
  labelRows,
  rowAttrs,
  headerRow,
  template,
  caption,
  colCount,
  emptyMessage,
  busy,
  virtualized,
  compact,
  ariaLabel,
  chrome,
}: BodyArgs) {
  const height =
    typeof virtualized === "object" ? (virtualized.height ?? 480) : 480
  const rowHeight =
    typeof virtualized === "object" ? (virtualized.rowHeight ?? 44) : 44
  const scrollRef = useRef<HTMLDivElement>(null)
  // Stable callbacks: the virtualizer memoises its measurements on getItemKey/estimateSize; new functions on every
  // render made each scroll frame re-measure every row (100k rows: dropped frames).
  const [keyFor] = useState(() =>
    lastCallMemo((all: AnyRow[]) => (index: number) => all[index]?.id ?? index)
  )
  const getItemKey = keyFor(rows)
  const estimateSize = useCallback(() => rowHeight, [rowHeight])
  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => scrollRef.current,
    estimateSize,
    getItemKey,
    overscan: 10,
    initialRect: { width: 800, height },
  })
  const items = virtualizer.getVirtualItems()
  const labels = labelRows(
    items.flatMap((item) =>
      rows[item.index]
        ? [{ row: rows[item.index]!, position: item.index + 1 }]
        : []
    )
  )
  return (
    <div
      ref={scrollRef}
      tabIndex={0}
      role="region"
      aria-busy={busy || undefined}
      aria-label={caption ? `${caption} (scrollable)` : "Table (scrollable)"}
      className={cn(
        chrome.frame,
        "relative overflow-auto outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
      )}
      style={{ height }}
    >
      <table
        role="table"
        aria-rowcount={rows.length + 1}
        aria-colcount={colCount}
        {...(ariaLabel ? { "aria-label": ariaLabel } : {})}
        {...(compact ? { "data-density": "compact" } : {})}
        className={cn("grid w-full border-collapse", chrome.text)}
      >
        {caption ? <caption className="sr-only">{caption}</caption> : null}
        <thead
          role="rowgroup"
          // The sticky header keeps an opaque fill over the scrolled rows (a theme may make the static header transparent).
          className={cn("z-sticky bg-surface-2 sticky top-0 grid", chrome.head)}
        >
          {headerRow}
        </thead>
        <tbody
          role="rowgroup"
          className="relative grid"
          style={
            {
              height:
                rows.length === 0 ? undefined : virtualizer.getTotalSize(),
            } as CSSProperties
          }
        >
          {rows.length === 0 ? (
            <tr role="row" aria-rowindex={2} className="grid">
              <td role="cell" className="text-fg-muted px-3 py-10 text-center">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            items.map((item) => {
              const row = rows[item.index]
              if (!row) return null
              return (
                <tr
                  key={row.id}
                  role="row"
                  aria-rowindex={item.index + 2}
                  {...rowAttrs(row)}
                  data-index={item.index}
                  className={cn(
                    "data-[selected]:bg-accent-soft absolute top-0 left-0 grid w-full",
                    chrome.row,
                    Boolean((rowAttrs(row) as { onClick?: unknown }).onClick) &&
                      "cursor-pointer"
                  )}
                  style={{
                    gridTemplateColumns: template,
                    height: item.size,
                    transform: `translateY(${item.start}px)`,
                  }}
                >
                  {renderCells(row, labels.get(row.id))}
                </tr>
              )
            })
          )}
        </tbody>
      </table>
    </div>
  )
}

export interface VirtualProps {
  /**
   * Virtualized body for large data (10k–100k rows): no pagination, only visible rows are in the DOM, the header stays
   * inside the scroll container (sticky), and `aria-rowcount`/`aria-rowindex` keep the full table size announced.
   */
  virtualized?: boolean | { height?: number; rowHeight?: number }
}

/**
 * Virtualization capability. This module is the only one that imports `@tanstack/react-virtual` (an OPTIONAL peer
 * dependency of the package: install it only when you use `virtualized`).
 */
export const virtual: TableCapability<VirtualProps> = {
  id: "virtual",
  features: {},
  useSetup: () => ({
    render: () => ({ body: (args) => <VirtualBody {...args} /> }),
  }),
}
