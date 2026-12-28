"use client"

import { Separator as BaseSeparator } from "@base-ui/react/separator"

import { cn } from "../lib/cn"

export interface SeparatorProps {
  orientation?: "horizontal" | "vertical"
  className?: string
}

/** Decorative divider (ui-v4 `.ui-v4-divider`): --sf-border-subtle (WebAlly glass maps it to --sf-border). */
export function Separator({
  orientation = "horizontal",
  className,
}: SeparatorProps) {
  return (
    <BaseSeparator
      data-slot="separator"
      orientation={orientation}
      className={cn(
        "bg-border-subtle shrink-0",
        orientation === "vertical" ? "h-full w-px self-stretch" : "h-px w-full",
        className
      )}
    />
  )
}
