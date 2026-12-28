"use client"

import { cloneElement, type ReactElement, type ReactNode } from "react"

import { cn } from "../lib/cn"

export interface BottomTabItem {
  id: string
  label: string
  icon: ReactNode
  href?: string
  /** Render another element as the tab (a router link): its props are merged and its children replaced. */
  render?: ReactElement<Record<string, unknown>>
  /** A count shown on the icon; 0 or undefined shows nothing. */
  badge?: number
}

export interface BottomTabsProps {
  /** At most 5 (further items are ignored). */
  items: BottomTabItem[]
  activeId?: string
  /** Called for an item without `href` or `render`. */
  onSelect?: (id: string) => void
  "aria-label"?: string
  className?: string
}

const TAB =
  "text-fg-muted flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 px-1 text-xs outline-none " +
  "focus-visible:ring-2 focus-visible:ring-ring aria-[current=page]:text-accent-text [&_svg]:size-5"

/**
 * BottomTabs: the phone tab bar, fixed to the bottom and shown below `md` only. The current tab carries
 * `aria-current="page"`. The bar pads for the device safe area with `pb-[env(safe-area-inset-bottom)]`.
 */
export function BottomTabs({
  items,
  activeId,
  onSelect,
  "aria-label": ariaLabel = "Primary",
  className,
}: BottomTabsProps) {
  return (
    <nav
      aria-label={ariaLabel}
      data-slot="bottom-tabs"
      className={cn(
        "bg-surface z-sticky fixed inset-x-0 bottom-0 border-t border-border pb-[env(safe-area-inset-bottom)] md:hidden",
        className
      )}
    >
      <ul className="flex items-stretch">
        {items.slice(0, 5).map((item) => {
          const body = (
            <>
              <span className="relative inline-flex">
                {item.icon}
                {item.badge ? (
                  <span
                    aria-hidden="true"
                    data-slot="bottom-tabs-badge"
                    className="bg-danger text-bg rounded-pill absolute -top-1 -right-2 inline-flex min-w-4 items-center justify-center px-1 text-[10px] leading-4"
                  >
                    {item.badge > 99 ? "99+" : item.badge}
                  </span>
                ) : null}
              </span>
              <span>{item.label}</span>
            </>
          )
          const common = {
            "data-slot": "bottom-tab",
            ...(item.badge
              ? { "aria-label": `${item.label}, ${item.badge} unread` }
              : {}),
            ...(item.id === activeId
              ? { "aria-current": "page" as const }
              : {}),
            className: TAB,
          }
          return (
            <li key={item.id} className="flex flex-1">
              {item.render ? (
                cloneElement(
                  item.render,
                  {
                    ...common,
                    className: cn(TAB, item.render.props.className as string),
                  },
                  body
                )
              ) : item.href ? (
                <a href={item.href} {...common}>
                  {body}
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => onSelect?.(item.id)}
                  {...common}
                >
                  {body}
                </button>
              )}
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
