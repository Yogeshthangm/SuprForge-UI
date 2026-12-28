import { KpiCard, type KpiCardProps } from "../components/kpi-card"
import { cn } from "../lib/cn"

export interface KpiRowProps {
  items: KpiCardProps[]
  /** Names the group for assistive technology. */
  "aria-label"?: string
  className?: string
}

/** The kit KpiCards in a responsive row: one column on a phone, two from `sm`, up to four from `xl`. */
export function KpiRow({
  items,
  "aria-label": ariaLabel,
  className,
}: KpiRowProps) {
  return (
    <div
      data-slot="kpi-row"
      {...(ariaLabel ? { role: "group", "aria-label": ariaLabel } : {})}
      className={cn(
        "grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4",
        className
      )}
    >
      {items.map((item, i) => (
        <KpiCard key={i} {...item} />
      ))}
    </div>
  )
}
