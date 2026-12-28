import { cloneElement, type ReactElement, type ReactNode } from "react"

import { Badge } from "../components/badge"
import { cn } from "../lib/cn"
import { relativeTime } from "./activity-feed"
import { EmptyState } from "./empty-state"

export interface ConversationItem {
  id: string
  name: ReactNode
  avatar?: ReactNode
  lastMessage?: ReactNode
  /** ISO 8601 time of the last message. */
  time?: string
  unread?: number
  status?: ReactNode
  href?: string
  /** A router link element (`<Link />`): cloned with the row's classes, `href` and name. Takes precedence over `href`. */
  linkRender?: ReactElement<{ className?: string; href?: string; children?: ReactNode; "aria-current"?: string }>
}

export interface ConversationListProps {
  items: ConversationItem[]
  activeId?: string
  emptyText?: string
  "aria-label": string
  /** The moment relative times count from. Pass it when rendering on the server, so the server and the browser agree; default: now. */
  now?: Date
  className?: string
}

const LINK =
  "after:absolute after:inset-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--sf-ring) rounded-control"

/** A list of conversations: name, last message, relative time, unread count. Each row is a stretched link. */
export function ConversationList({
  items,
  activeId,
  emptyText = "No conversations yet",
  "aria-label": ariaLabel,
  now,
  className,
}: ConversationListProps) {
  if (items.length === 0)
    return <EmptyState title={emptyText} headingLevel={3} className={className} />
  const ref = now ?? new Date()
  return (
    <ul
      aria-label={ariaLabel}
      data-slot="conversation-list"
      className={cn("divide-border flex flex-col divide-y", className)}
    >
      {items.map((it) => {
        const unread = (it.unread ?? 0) > 0
        const name = (
          <span className={cn("truncate text-sm", unread ? "font-semibold" : "font-medium")}>
            {it.name}
          </span>
        )
        const linkClass = cn("flex min-w-0 flex-1 items-center", LINK)
        const link = it.linkRender ? (
          cloneElement(it.linkRender, {
            className: cn(linkClass, it.linkRender.props.className),
            "aria-current": it.id === activeId ? "true" : undefined,
            children: name,
          })
        ) : it.href ? (
          <a href={it.href} className={linkClass} aria-current={it.id === activeId ? "true" : undefined}>
            {name}
          </a>
        ) : (
          name
        )
        return (
          <li
            key={it.id}
            data-unread={unread || undefined}
            data-active={it.id === activeId || undefined}
            className={cn(
              "text-fg relative flex items-start gap-3 px-3 py-3",
              it.id === activeId && "bg-surface-2"
            )}
          >
            {it.avatar ? <span className="shrink-0">{it.avatar}</span> : null}
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <div className="flex items-center gap-2">
                {link}
                {it.status ? <span className="relative shrink-0">{it.status}</span> : null}
                {it.time ? (
                  <time dateTime={it.time} className="text-fg-muted shrink-0 text-xs">
                    {relativeTime(it.time, ref)}
                  </time>
                ) : null}
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    "min-w-0 flex-1 truncate text-xs",
                    unread ? "text-fg font-medium" : "text-fg-muted"
                  )}
                >
                  {it.lastMessage}
                </span>
                {unread ? (
                  <Badge tone="accent">
                    {it.unread}
                    <span className="sr-only"> unread</span>
                  </Badge>
                ) : null}
              </div>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
