import type { ReactNode } from "react"

import { cn } from "../lib/cn"

/**
 * RecordDetails: a key/value list (the record dialog's field list), on tokens.
 *
 * Old API kept: `items` (`{ key, label, value }`; `key` is the React key), `as` (`dl` default with dt/dd, or `div`
 * with plain spans) and `className`. Every visible string comes from `items`.
 */
export interface RecordDetailsItem {
  key: string
  label: ReactNode
  value: ReactNode
}

export interface RecordDetailsProps {
  items: RecordDetailsItem[]
  as?: "dl" | "div"
  className?: string
}

/*
 * P6: the row's line height is the optional --sf-record-details-leading (fallback text-sm's own line height, so other
 * themes keep the 20 px line). SuprWorks sets ui-v1's: the row was `text-[14px]` with no leading, so it inherited the
 * body's 1.5 (21 px, a 42 px row pitch).
 */
const ROW =
  "flex justify-between gap-4 py-2.5 text-sm leading-[var(--sf-record-details-leading,calc(1.25/0.875))]"
const KEY = "text-fg-subtle"
const VALUE = "text-fg text-right"

export function RecordDetails({
  items,
  as = "dl",
  className,
}: RecordDetailsProps) {
  const list = cn("divide-border-subtle divide-y", className)
  if (as === "div") {
    return (
      <div data-slot="record-details" className={list}>
        {items.map((it) => (
          <div key={it.key} className={ROW}>
            <span className={KEY}>{it.label}</span>
            <span className={VALUE}>{it.value}</span>
          </div>
        ))}
      </div>
    )
  }
  return (
    <dl data-slot="record-details" className={list}>
      {items.map((it) => (
        <div key={it.key} className={ROW}>
          <dt className={KEY}>{it.label}</dt>
          <dd className={VALUE}>{it.value}</dd>
        </div>
      ))}
    </dl>
  )
}
