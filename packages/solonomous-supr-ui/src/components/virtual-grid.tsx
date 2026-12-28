"use client"
import { defaultRangeExtractor, useVirtualizer } from "@tanstack/react-virtual"
import {
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react"

import { cn } from "../lib/cn"

export interface VirtualGridColumn<T> {
  key: string
  header: string
  width?: number
  render?: (row: T) => ReactNode
}

export interface VirtualGridProps<T> {
  rows: T[]
  columns: VirtualGridColumn<T>[]
  height: number
  rowHeight?: number
  label?: string
  /** Enter on a cell without an inner control (row index, column key). */
  onCellActivate?: (rowIndex: number, columnKey: string) => void
  className?: string
}

/** Row -1 is the header row (part of the grid's navigation, per the ARIA grid pattern). */
type Pos = { r: number; c: number }

const FOCUSABLE =
  "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([data-cell])"

/**
 * Interactive, virtualized ARIA grid (decision for M08: this is the INTERACTIVE grid; the read-only large table is
 * `DataTable virtualized`). One tab stop (roving tabindex on cells); Arrow keys move by cell, Home/End to the row's
 * first/last cell, Ctrl+Home/Ctrl+End to the grid's first/last cell, PageUp/PageDown by a visible page. Enter/F2 move
 * focus into a cell's control (Escape returns to the cell) or call `onCellActivate`. The header row sits inside the
 * scroll container (sticky); aria-rowcount/aria-rowindex/aria-colindex stay true while only visible rows render, and
 * the active row is always rendered so the tab stop never disappears.
 */
export function VirtualGrid<T>({
  rows,
  columns,
  height,
  rowHeight = 36,
  label = "Data grid",
  onCellActivate,
  className,
}: VirtualGridProps<T>) {
  const gridRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState<Pos>({ r: -1, c: 0 })
  const wantFocus = useRef(false)
  const headerHeight = rowHeight
  const lastR = rows.length - 1
  const lastC = columns.length - 1
  const page = Math.max(1, Math.floor((height - headerHeight) / rowHeight) - 1)
  const pos: Pos = {
    r: Math.min(active.r, lastR),
    c: Math.min(active.c, Math.max(0, lastC)),
  }

  const v = useVirtualizer({
    count: rows.length,
    getScrollElement: () => gridRef.current,
    estimateSize: () => rowHeight,
    overscan: 8,
    scrollMargin: headerHeight,
    scrollPaddingStart: headerHeight,
    initialRect: { width: 800, height },
    rangeExtractor: (range) => {
      const out = defaultRangeExtractor(range)
      if (pos.r >= 0 && !out.includes(pos.r)) {
        out.push(pos.r)
        out.sort((a, b) => a - b)
      }
      return out
    },
  })

  useLayoutEffect(() => {
    if (!wantFocus.current) return
    const el = gridRef.current?.querySelector<HTMLElement>(
      `[data-cell="${pos.r}:${pos.c}"]`
    )
    if (el) {
      el.focus({ preventScroll: true })
      // The virtualizer scrolls rows only; keep the cell's column in view horizontally (the grid scrolls on both axes).
      const grid = gridRef.current!
      const left = el.offsetLeft
      const right = left + el.offsetWidth
      if (left < grid.scrollLeft) grid.scrollLeft = left
      else if (right > grid.scrollLeft + grid.clientWidth)
        grid.scrollLeft = right - grid.clientWidth
      wantFocus.current = false
    }
  })

  function moveTo(next: Pos) {
    const r = Math.max(-1, Math.min(lastR, next.r))
    const c = Math.max(0, Math.min(lastC, next.c))
    setActive({ r, c })
    wantFocus.current = true
    if (r >= 0) v.scrollToIndex(r, { align: "auto" })
    else if (gridRef.current) gridRef.current.scrollTop = 0
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const target = e.target as HTMLElement
    const inCell = target.hasAttribute("data-cell")
    if (!inCell) {
      // Inside a cell's control: Escape (or F2) returns to the cell; everything else belongs to the control.
      if (e.key === "Escape" || e.key === "F2") {
        e.preventDefault()
        moveTo(pos)
      }
      return
    }
    const ctrl = e.ctrlKey || e.metaKey
    let next: Pos | null = null
    switch (e.key) {
      case "ArrowRight":
        next = { r: pos.r, c: pos.c + 1 }
        break
      case "ArrowLeft":
        next = { r: pos.r, c: pos.c - 1 }
        break
      case "ArrowDown":
        next = { r: pos.r + 1, c: pos.c }
        break
      case "ArrowUp":
        next = { r: pos.r - 1, c: pos.c }
        break
      case "Home":
        next = ctrl ? { r: -1, c: 0 } : { r: pos.r, c: 0 }
        break
      case "End":
        next = ctrl ? { r: lastR, c: lastC } : { r: pos.r, c: lastC }
        break
      case "PageDown":
        next = { r: pos.r + page, c: pos.c }
        break
      case "PageUp":
        next = { r: Math.max(pos.r < 0 ? -1 : 0, pos.r - page), c: pos.c }
        break
      case "Enter":
      case "F2": {
        const inner = target.querySelector<HTMLElement>(FOCUSABLE)
        e.preventDefault()
        if (inner) inner.focus()
        else if (pos.r >= 0 && columns[pos.c])
          onCellActivate?.(pos.r, columns[pos.c]!.key)
        return
      }
      default:
        return
    }
    e.preventDefault()
    moveTo(next)
  }

  const template = columns
    .map((c) => (c.width ? `${c.width}px` : "minmax(120px,1fr)"))
    .join(" ")
  const cellProps = (r: number, c: number) => ({
    "data-cell": `${r}:${c}`,
    tabIndex: r === pos.r && c === pos.c ? 0 : -1,
    onFocus: () => {
      if (r !== active.r || c !== active.c) setActive({ r, c })
    },
  })

  return (
    <div
      ref={gridRef}
      role="grid"
      aria-label={label}
      aria-rowcount={rows.length + 1}
      aria-colcount={columns.length}
      onKeyDown={onKeyDown}
      className={cn(
        "rounded-surface bg-surface relative overflow-auto border border-border text-sm",
        className
      )}
      style={{ height }}
    >
      <div role="rowgroup" className="z-sticky sticky top-0">
        <div
          role="row"
          aria-rowindex={1}
          className="bg-surface-2 text-fg-muted grid text-xs font-medium tracking-wide uppercase"
          style={{ gridTemplateColumns: template, height: headerHeight }}
        >
          {columns.map((c, i) => (
            <div
              key={c.key}
              role="columnheader"
              aria-colindex={i + 1}
              {...cellProps(-1, i)}
              className="flex items-center truncate px-3 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
            >
              {c.header}
            </div>
          ))}
        </div>
      </div>
      <div
        role="rowgroup"
        className="relative"
        style={{ height: v.getTotalSize() }}
      >
        {v.getVirtualItems().map((item) => {
          const row = rows[item.index] as T
          return (
            <div
              key={item.key}
              role="row"
              aria-rowindex={item.index + 2}
              className="hover:bg-surface-2 absolute top-0 left-0 grid w-full border-t border-border"
              style={{
                gridTemplateColumns: template,
                height: item.size,
                transform: `translateY(${item.start - headerHeight}px)`,
              }}
            >
              {columns.map((c, i) => (
                <div
                  key={c.key}
                  role="gridcell"
                  aria-colindex={i + 1}
                  {...cellProps(item.index, i)}
                  className="text-fg flex items-center truncate px-3 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                >
                  {c.render
                    ? c.render(row)
                    : String((row as Record<string, unknown>)[c.key] ?? "")}
                </div>
              ))}
            </div>
          )
        })}
      </div>
    </div>
  )
}
