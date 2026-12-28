// No "use client": the static table uses no hooks and no context, so server components render it too.
import type { ComponentProps } from "react"

import { cn } from "../lib/cn"
import {
  BODY_TYPE,
  CAPTION,
  CELL_PAD,
  FRAME,
  FRAME_FOCUS,
  HEAD,
  HEAD_FILL,
  HEAD_TYPE,
  ROW_HOVER,
  ROW_LINE,
  scrollRegion,
} from "./table-chrome"

/*
 * The static table (Table 1.0.0, 2026-12-09): a table whose rows are written out, for what a column-definition table
 * (DataTableCore) does not express: row headers, several bodies as row groups, footer rows with totals, cells that span
 * columns and a class per cell. It draws DataTableCore's chrome from the same class strings (table-chrome.ts), so the
 * two look the same in every theme and read the same `--sf-table-*` tokens.
 *
 * Specificity, so that a class on a part always wins over the part's own look:
 *   - the text colour is on the body and footer row groups (`text-fg`), and cells inherit it;
 *   - every header cell inherits its weight and alignment at zero specificity (`:where`): a column header takes the
 *     header row group's (the head weight, left), a row header in a body looks like a cell, and a `font-*` or
 *     `text-right` class on the cell wins over both (a plain `th` is bold and centred in the browser's own styles);
 *   - header rows drop the row line and the hover, footer rows drop the hover, through their row group.
 */

/** Header rows draw no row line and no hover (DataTableCore's header row has neither). */
const HEADER_ROWS = "[&>tr]:border-0 [&>tr]:hover:bg-transparent"
/** Footer rows keep the row line above the totals, without the hover. */
const FOOTER_ROWS = "[&>tr]:hover:bg-transparent"
/** A header cell inherits weight and alignment from its row group; any class on it wins. */
const HEAD_CELL =
  "[:where(&)]:[font-weight:inherit] [:where(&)]:[text-align:inherit]"
const NUMERIC = "text-right tabular-nums"

export interface TableProps extends ComponentProps<"table"> {
  /**
   * Makes the frame a focusable scroll region named "<scrollLabel> (scrollable)", with the kit's focus outline, so a
   * keyboard can scroll a table wider than the screen (WCAG 2.1.1). Pass the table's own name (its caption). Without
   * it the table's `aria-label` names the frame; with neither, the frame is plain. A `TableCaption` alone does not make
   * the frame a region: the caption names the table, not the frame, so give `scrollLabel` the caption's text.
   */
  scrollLabel?: string
  /** Classes for the frame, the scroll container around the table (`className` goes to the table element). */
  frameClassName?: string
}

/**
 * The frame (DataTableCore's: radius, fill, border, horizontal scroll) and the table element. The frame is a
 * keyboard-scrollable region only when `scrollLabel` is given (or, failing it, the table's `aria-label`); a
 * `TableCaption` alone does not make it one.
 */
export function Table({
  scrollLabel,
  frameClassName,
  className,
  ...props
}: TableProps) {
  const name = scrollLabel || props["aria-label"] || undefined
  return (
    <div
      data-slot="table-frame"
      className={cn(
        FRAME,
        "overflow-x-auto",
        name && FRAME_FOCUS,
        frameClassName
      )}
      {...scrollRegion(name)}
    >
      <table
        data-slot="table"
        className={cn("w-full border-collapse", BODY_TYPE, className)}
        {...props}
      />
    </div>
  )
}

/** The table's name, for assistive technology only (an sr-only span, as on DataTableCore). Title the table visibly with a heading. */
export function TableCaption({
  className,
  children,
  ...props
}: ComponentProps<"caption">) {
  return (
    <caption
      data-slot="table-caption"
      className={cn(CAPTION, className)}
      {...props}
    >
      <span className="sr-only">{children}</span>
    </caption>
  )
}

/** `thead`: the header fill, colour, type and bottom line. */
export function TableHeader({ className, ...props }: ComponentProps<"thead">) {
  return (
    <thead
      data-slot="table-header"
      className={cn(HEAD_FILL, HEAD, HEAD_TYPE, HEADER_ROWS, className)}
      {...props}
    />
  )
}

/** `tbody`: one row group. A table may have several (one per group of rows). */
export function TableBody({ className, ...props }: ComponentProps<"tbody">) {
  return (
    <tbody
      data-slot="table-body"
      className={cn("text-fg", className)}
      {...props}
    />
  )
}

/** `tfoot`: footer rows, such as totals. */
export function TableFooter({ className, ...props }: ComponentProps<"tfoot">) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn("text-fg", FOOTER_ROWS, className)}
      {...props}
    />
  )
}

/** `tr`: DataTableCore's row line and hover (none in a header, no hover in a footer). */
export function TableRow({ className, ...props }: ComponentProps<"tr">) {
  return (
    <tr
      data-slot="table-row"
      className={cn("transition-colors", ROW_LINE, ROW_HOVER, className)}
      {...props}
    />
  )
}

export interface TableHeadProps extends Omit<ComponentProps<"th">, "scope"> {
  /** `col` for a column header, `row` for a row header; `colgroup` and `rowgroup` for a header of a group. */
  scope?: "col" | "row" | "colgroup" | "rowgroup"
  /** A number column: right-aligned with tabular figures. */
  numeric?: boolean
}

/** `th`: a column or row header with DataTableCore's cell padding. */
export function TableHead({ numeric, className, ...props }: TableHeadProps) {
  return (
    <th
      data-slot="table-head"
      className={cn(CELL_PAD, HEAD_CELL, numeric && NUMERIC, className)}
      {...props}
    />
  )
}

export interface TableCellProps extends ComponentProps<"td"> {
  /** A number or an amount: right-aligned with tabular figures (DataTableCore's `align: "right"`). */
  numeric?: boolean
}

/** `td`: a cell with DataTableCore's cell padding. */
export function TableCell({ numeric, className, ...props }: TableCellProps) {
  return (
    <td
      data-slot="table-cell"
      className={cn(CELL_PAD, numeric && NUMERIC, className)}
      {...props}
    />
  )
}
