"use client"
import { Accordion as BaseAccordion } from "@base-ui/react/accordion"
import { ChevronDown } from "lucide-react"
import type { ReactNode } from "react"

import { cn } from "../lib/cn"

export interface AccordionItem {
  value: string
  title: ReactNode
  content: ReactNode
}

export interface AccordionProps {
  items: AccordionItem[]
  multiple?: boolean
  defaultValue?: string[]
  className?: string
  /**
   * `bordered` (default): the kit look below. `card` (from 1.2.0): each item is its own surface card (`rounded-card
   * bg-surface shadow-1`) with a gap between cards, a full-width trigger row and the chevron in a round chip that turns
   * accent (`accent-soft` fill, `accent-text`) and rotates when open. `inset` (from 1.2.0): for nesting inside a card;
   * each item is a `surface-2` tile that becomes `surface` with a `border-subtle` border when open, with a smaller
   * trigger row and chevron chip. `card` and `inset` render the title in a flexible area exactly as given (text,
   * badges, a progress bar) and ignore `classNames`. `unstyled` (opt-in, like Button `variant="unstyled"`): the same Base UI
   * structure (Root, Item, Header as h3, Trigger with the title and an `aria-hidden` ChevronDown, Panel) with no kit
   * class at all, not even a focus indicator or the height transition; each part takes exactly its `classNames` entry
   * and the panel holds `content` directly (no padded wrapper). Style the open state with Base UI's data attributes
   * (`data-[panel-open]` on the trigger, `data-[open]` on the item and panel).
   */
  variant?: "bordered" | "unstyled" | "card" | "inset"
  /**
   * One class per part, read only by `variant="unstyled"` (`bordered`, `card` and `inset` ignore it). The root also
   * gets `className`.
   */
  classNames?: {
    root?: string
    item?: string
    header?: string
    trigger?: string
    chevron?: string
    panel?: string
  }
}

interface StyledParts {
  root: string
  item: string
  trigger: string
  chevron: string
  content: string
}

// Shared by `card` and `inset`: the trigger's type and focus ring follow `bordered`; the title area takes the free
// width; the chevron is a round chip (an outer svg with padding) that turns accent and rotates when its panel is open.
const STYLED_TRIGGER =
  "group font-control text-fg flex w-full items-center text-left text-[length:var(--sf-control-text)] leading-normal outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset motion-safe:transition-colors motion-safe:duration-(--sf-duration-fast)"
const STYLED_CHEVRON =
  "rounded-pill text-fg-muted shrink-0 group-data-[panel-open]:bg-accent-soft group-data-[panel-open]:text-accent-text group-data-[panel-open]:rotate-180 motion-safe:transition-[rotate,background-color,color] motion-safe:duration-(--sf-duration-base) motion-safe:ease-sf"
const STYLED_PANEL =
  "text-fg h-[var(--accordion-panel-height)] overflow-hidden text-sm motion-safe:transition-[height] motion-safe:duration-(--sf-duration-base) motion-safe:ease-sf data-[ending-style]:h-0 data-[starting-style]:h-0"

const STYLED: Record<"card" | "inset", StyledParts> = {
  card: {
    root: "flex flex-col gap-3",
    item: "rounded-card bg-surface text-fg shadow-1 overflow-hidden",
    trigger: cn(STYLED_TRIGGER, "hover:bg-surface-2 gap-4 px-5 py-4"),
    chevron: cn(STYLED_CHEVRON, "bg-chip size-8 p-2"),
    content: "px-5 pb-5",
  },
  inset: {
    root: "flex flex-col gap-2",
    item: "rounded-surface bg-surface-2 text-fg data-[open]:bg-surface data-[open]:border-border-subtle overflow-hidden border border-transparent motion-safe:transition-colors motion-safe:duration-(--sf-duration-fast)",
    trigger: cn(STYLED_TRIGGER, "hover:bg-chip gap-3 px-4 py-3"),
    chevron: cn(STYLED_CHEVRON, "bg-surface size-7 p-1.5"),
    content: "px-4 pb-4",
  },
}

/**
 * Accordion on direct Base UI Accordion (button triggers, aria-expanded, region panels). Bordered like ui-v4
 * `.ui-v4-accordion--bordered`: outer --sf-border, items divided by --sf-border-subtle; triggers in --sf-control-text
 * at --sf-weight-control with a --sf-chip hover fill (Atlas 16 px semibold on chip-bg; WebAlly 13 px medium on
 * surface-2, as before). `variant="card"` puts each item on its own surface card and `variant="inset"` on a surface-2
 * tile for nesting inside a card; both show the chevron in a round chip that turns accent when open, and animate the
 * chevron and the panel height only under `motion-safe`. `variant="unstyled"` keeps the behaviour and drops every kit
 * class (see `AccordionProps`).
 */
export function Accordion({
  items,
  multiple = false,
  defaultValue,
  className,
  variant = "bordered",
  classNames = {},
}: AccordionProps) {
  if (variant === "unstyled")
    return (
      <BaseAccordion.Root
        multiple={multiple}
        {...(defaultValue ? { defaultValue } : {})}
        className={cn(classNames.root, className)}
      >
        {items.map((item) => (
          <BaseAccordion.Item
            key={item.value}
            value={item.value}
            className={classNames.item}
          >
            <BaseAccordion.Header className={classNames.header}>
              <BaseAccordion.Trigger className={classNames.trigger}>
                {item.title}
                <ChevronDown aria-hidden className={classNames.chevron} />
              </BaseAccordion.Trigger>
            </BaseAccordion.Header>
            <BaseAccordion.Panel className={classNames.panel}>
              {item.content}
            </BaseAccordion.Panel>
          </BaseAccordion.Item>
        ))}
      </BaseAccordion.Root>
    )
  if (variant === "card" || variant === "inset") {
    const parts = STYLED[variant]
    return (
      <BaseAccordion.Root
        multiple={multiple}
        {...(defaultValue ? { defaultValue } : {})}
        className={cn(parts.root, className)}
      >
        {items.map((item) => (
          <BaseAccordion.Item
            key={item.value}
            value={item.value}
            className={parts.item}
          >
            <BaseAccordion.Header className="m-0">
              <BaseAccordion.Trigger className={parts.trigger}>
                <span className="min-w-0 flex-1">{item.title}</span>
                <ChevronDown aria-hidden className={parts.chevron} />
              </BaseAccordion.Trigger>
            </BaseAccordion.Header>
            <BaseAccordion.Panel className={STYLED_PANEL}>
              <div className={parts.content}>{item.content}</div>
            </BaseAccordion.Panel>
          </BaseAccordion.Item>
        ))}
      </BaseAccordion.Root>
    )
  }
  return (
    <BaseAccordion.Root
      multiple={multiple}
      {...(defaultValue ? { defaultValue } : {})}
      className={cn(
        "divide-border-subtle rounded-surface divide-y border border-border",
        className
      )}
    >
      {items.map((item) => (
        <BaseAccordion.Item key={item.value} value={item.value}>
          <BaseAccordion.Header className="m-0">
            <BaseAccordion.Trigger className="group font-control text-fg hover:bg-chip flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-[length:var(--sf-control-text)] leading-normal outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset">
              {item.title}
              <ChevronDown
                aria-hidden
                className="text-fg-muted size-4 shrink-0 transition-transform duration-[var(--sf-duration-base)] group-data-[panel-open]:rotate-180"
              />
            </BaseAccordion.Trigger>
          </BaseAccordion.Header>
          <BaseAccordion.Panel className="text-fg-muted h-[var(--accordion-panel-height)] overflow-hidden text-sm transition-[height] duration-[var(--sf-duration-base)] ease-[var(--sf-ease)] data-[ending-style]:h-0 data-[starting-style]:h-0">
            <div className="px-4 pb-4">{item.content}</div>
          </BaseAccordion.Panel>
        </BaseAccordion.Item>
      ))}
    </BaseAccordion.Root>
  )
}
