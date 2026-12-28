import type { HTMLAttributes } from "react"

import { cn } from "../lib/cn"

export function Kbd({ className, ...props }: HTMLAttributes<HTMLElement>) {
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        "bg-surface-2 text-fg-muted inline-flex h-5 min-w-5 items-center justify-center rounded-[4px] border px-1 font-mono text-[11px] font-medium",
        className
      )}
      {...props}
    />
  )
}
