"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"
import type { ReactNode } from "react"

import { PAGER_GEOMETRY, TokenIconButton } from "../components/button"
import { Select } from "../components/select"
import { cn } from "../lib/cn"

/**
 * ListPagination: page controls for a list the server pages ("21–40 of 132", previous, "Page 2 of 7", next). The pack
 * DataTable's own pager counts rows already in the browser; this one is driven by the server's total.
 *
 * Old API kept: `page` (1-based), `pageSize`, `total`, `onPage`, `className`; hidden when everything fits on one
 * page; numbers grouped the Indian way (`en-IN`). Additive: `pageSizeOptions` + `onPageSizeChange` add a page-size
 * Select (`controlSize="sm"`), and `labels` replaces any of the default English strings. The previous / next radius is
 * the optional --sf-radius-pager (P5 R7; fallback the control radius, SuprWorks the pill of ui-v1's `rounded-full`).
 */
export interface ListPaginationLabels {
  /** Default "Pagination". */
  nav?: string
  /** Default "Previous page". */
  previous?: string
  /** Default "Next page". */
  next?: string
  /** Default "Rows per page". */
  pageSize?: string
  /** Default `${from}–${to} of ${total}`, each number grouped with `en-IN`. */
  range?: (from: string, to: string, total: string) => ReactNode
  /** Default `Page ${page} of ${pages}`. */
  page?: (page: number, pages: number) => ReactNode
}

export interface ListPaginationProps {
  /** 1-based. */
  page: number
  pageSize: number
  total: number
  onPage: (page: number) => void
  pageSizeOptions?: number[]
  onPageSizeChange?: (pageSize: number) => void
  labels?: ListPaginationLabels
  className?: string
}

const group = (value: number) => value.toLocaleString("en-IN")

export function ListPagination({
  page: requested,
  pageSize,
  total,
  onPage,
  pageSizeOptions,
  onPageSizeChange,
  labels,
  className,
}: ListPaginationProps) {
  const pages = Math.max(1, Math.ceil(total / pageSize))
  const sizes = pageSizeOptions && onPageSizeChange ? pageSizeOptions : null
  if (pages <= 1 && !sizes) return null
  const page = Math.min(Math.max(1, requested), pages)
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, total)
  return (
    <nav
      aria-label={labels?.nav ?? "Pagination"}
      data-slot="list-pagination"
      className={cn(
        "text-fg-muted flex flex-wrap items-center justify-between gap-3 text-[13px]",
        className
      )}
    >
      <span className="tabular-nums">
        {labels?.range
          ? labels.range(group(from), group(to), group(total))
          : `${group(from)}–${group(to)} of ${group(total)}`}
      </span>
      <span className="flex items-center gap-2">
        {sizes ? (
          <Select
            aria-label={labels?.pageSize ?? "Rows per page"}
            controlSize="sm"
            fit
            value={String(pageSize)}
            onValueChange={(v) => onPageSizeChange?.(Number(v))}
            options={sizes.map((n) => ({ value: String(n), label: String(n) }))}
          />
        ) : null}
        {pages > 1 ? (
          <>
            <TokenIconButton
              variant="outline"
              size="sm"
              geometry={PAGER_GEOMETRY}
              label={labels?.previous ?? "Previous page"}
              disabled={page <= 1}
              onClick={() => onPage(page - 1)}
            >
              <ChevronLeft aria-hidden className="size-4" />
            </TokenIconButton>
            {/* L-6: the current page is status text, not a link, so no aria-current (it marks the current item of a
                set of links); a polite live region says the new page after Previous / Next. */}
            <span
              className="tabular-nums"
              aria-live="polite"
              aria-atomic="true"
            >
              {labels?.page
                ? labels.page(page, pages)
                : `Page ${page} of ${pages}`}
            </span>
            <TokenIconButton
              variant="outline"
              size="sm"
              geometry={PAGER_GEOMETRY}
              label={labels?.next ?? "Next page"}
              disabled={page >= pages}
              onClick={() => onPage(page + 1)}
            >
              <ChevronRight aria-hidden className="size-4" />
            </TokenIconButton>
          </>
        ) : null}
      </span>
    </nav>
  )
}
