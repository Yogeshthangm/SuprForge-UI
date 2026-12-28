"use client"

import { Collapsible as BaseCollapsible } from "@base-ui/react/collapsible"
import { ChevronDown } from "lucide-react"
import type { ReactNode } from "react"

import { cn } from "../lib/cn"
import { Badge } from "./badge"

export interface CollapsibleProps {
  title: ReactNode
  /** A count shown as a badge beside the title (for example active filters). Hidden when 0 or undefined. */
  count?: number
  defaultOpen?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
  children: ReactNode
  className?: string
}

const FOCUS =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--sf-ring)"

/** One show/hide section: a button trigger with a rotating chevron and an optional count badge. */
export function Collapsible({
  title,
  count,
  defaultOpen,
  open,
  onOpenChange,
  children,
  className,
}: CollapsibleProps) {
  return (
    <BaseCollapsible.Root
      defaultOpen={defaultOpen}
      open={open}
      onOpenChange={(o) => onOpenChange?.(o)}
      data-slot="collapsible"
      className={cn("flex w-full flex-col", className)}
    >
      <BaseCollapsible.Trigger
        className={cn(
          "group rounded-control text-fg flex w-full items-center gap-2 py-2 text-start text-sm font-medium",
          FOCUS
        )}
      >
        <span className="min-w-0 flex-1">{title}</span>
        {count ? (
          <Badge tone="accent">
            {count}
            <span className="sr-only"> active</span>
          </Badge>
        ) : null}
        <ChevronDown
          aria-hidden
          className="text-fg-muted size-4 shrink-0 motion-safe:transition-transform motion-safe:duration-(--sf-duration-base) group-data-[panel-open]:rotate-180"
        />
      </BaseCollapsible.Trigger>
      <BaseCollapsible.Panel className="text-fg text-sm">
        {children}
      </BaseCollapsible.Panel>
    </BaseCollapsible.Root>
  )
}
