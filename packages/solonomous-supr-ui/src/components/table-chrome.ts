// No "use client" and no imports: class strings only. DataTableCore (data-table/core.tsx) and the static Table
// (table.tsx, a server-safe module) draw their chrome from these strings, so both tables stay identical.

/*
 * Table chrome tokens (P4b-1: the ui-v1 SuprWorks table). Each optional token falls back to the class used before it,
 * so a theme that leaves it unset (Atlas, WebAlly glass) renders exactly as before; SuprWorks sets the ui-v1 values.
 *   frame   --sf-table-frame-border   wrapper border width (1px; SuprWorks 0: the table sits borderless in its Card,
 *                                     and without a Card the white rounded wrapper is the ui-v1 surface card)
 *   head    --sf-table-head-bg (surface-2), -fg (fg-muted), -border (the thead bottom edge, `0 solid transparent`: in the
 *           collapsed model a body row's own top line wins over it, so it only shows on an empty table); comfortable
 *           only: -size (text-xs), -leading (1/0.75), -weight (500), -case (uppercase), -tracking (0.025em)
 *   body    --sf-table-text (text-sm), --sf-table-leading (1.25/0.875), --sf-table-row-line (border),
 *           --sf-table-row-hover (surface-2; comfortable only); P6: the row line's widths --sf-table-row-line-top (1px)
 *           and -bottom (0px). SuprWorks draws ui-v1's line UNDER each row (0px / 1px): in Chromium a row's own top line
 *           is painted next to the thead line instead of collapsing into it, so the old top line doubled the head line
 *           and moved every row 1 px down
 *   caption P6: --sf-table-caption-position (absolute) and --sf-table-caption-space (0px). The caption text is an
 *           sr-only span, so the caption box is empty. By default the box is out of flow, as the sr-only caption before
 *           P6 was (an in-flow empty caption moves Chromium's header fill half a pixel under the separator, which a
 *           translucent theme border shows). SuprWorks puts it in flow (static) with a 16 px top margin: ui-v1's
 *           TableCaption `mt-4` around `<span class="sr-only">`, a band above the header inside the table
 *   footer  P6: --sf-table-footer-empty-display (flex): the footer row with neither the row count nor a pager is empty,
 *           and SuprWorks hides it (none), so it adds no gap under the table (ui-v1 tables had no footer)
 *   cells   comfortable th/td: --sf-table-cell-py (2 spacing steps), -ps and -pe (3 steps each). Logical sides on
 *           purpose: Tailwind orders padding-inline-start/-end before padding-left/-right, so a column's own `pl-5` /
 *           `pr-5` (className) still wins over them. Compact keeps `px-3 py-2` / `py-1.5`.
 *   sort    --sf-table-sort-active-fg (sorting.tsx): the sorted header button's colour (fg)
 */
export const FRAME =
  "rounded-surface bg-surface [background-image:var(--sf-surface-sheen,none)] shadow-[var(--sf-surface-shadow,0_0_#0000)] border-[length:var(--sf-table-frame-border,1px)] border-border"
export const HEAD_FILL = "bg-[var(--sf-table-head-bg,var(--sf-surface-2))]"
export const HEAD =
  "text-[color:var(--sf-table-head-fg,var(--sf-fg-muted))] text-left [border-bottom:var(--sf-table-head-border,0_solid_transparent)]"
export const HEAD_WEIGHT = "[font-weight:var(--sf-table-head-weight,500)]"
export const HEAD_TYPE =
  "text-[length:var(--sf-table-head-size,var(--sf-text-xs))] leading-[var(--sf-table-head-leading,calc(1/0.75))] " +
  HEAD_WEIGHT +
  " [text-transform:var(--sf-table-head-case,uppercase)] tracking-[var(--sf-table-head-tracking,0.025em)]"
export const CELL_PAD =
  "py-[var(--sf-table-cell-py,calc(var(--spacing)*2))] ps-[var(--sf-table-cell-ps,calc(var(--spacing)*3))] pe-[var(--sf-table-cell-pe,calc(var(--spacing)*3))]"
export const BODY_TYPE =
  "text-[length:var(--sf-table-text,var(--sf-text-sm))] leading-[var(--sf-table-leading,calc(1.25/0.875))]"
export const ROW_LINE =
  "border-t-[length:var(--sf-table-row-line-top,1px)] border-b-[length:var(--sf-table-row-line-bottom,0px)] border-[color:var(--sf-table-row-line,var(--sf-border))]"
export const ROW_HOVER =
  "hover:bg-[var(--sf-table-row-hover,var(--sf-surface-2))]"
/** A row that needs attention (`rowTone`, `data-tone="danger"`): the soft danger fill, a wash at rest and full on hover. */
export const ROW_TONE =
  "data-[tone=danger]:bg-danger-soft/70 data-[tone=danger]:hover:bg-danger-soft"
export const CAPTION =
  "[position:var(--sf-table-caption-position,absolute)] mt-[var(--sf-table-caption-space,0px)]"
export const FOOTER_EMPTY =
  "empty:[display:var(--sf-table-footer-empty-display,flex)]"
/*
 * The scroll frame of a named table (OQ-2, found by the solonomous-supr S29 browser run: at 390 px a table with plain
 * rows scrolled sideways with nothing a keyboard could reach; axe `scrollable-region-focusable`). It is a focusable
 * region (WAI pattern for a scrolling table), named "<the table's name> (scrollable)", as the virtual body names its
 * own scroller: a card or section named like the table keeps a unique landmark name (axe `landmark-unique`). The focus
 * outline is the kit's ring token, drawn 2 px inside the frame: it paints over the header fill, an ancestor's overflow
 * cannot clip it, and forced colours keep it (they drop a box-shadow ring). A table with no name keeps the plain frame.
 */
export const FRAME_FOCUS =
  "focus-visible:outline-solid focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"

/** The frame's region attributes: named "<name> (scrollable)", or none without a name. */
export function scrollRegion(name: string | undefined) {
  return name
    ? {
        role: "region",
        tabIndex: 0,
        "aria-label": `${name} (scrollable)`,
      }
    : {}
}
