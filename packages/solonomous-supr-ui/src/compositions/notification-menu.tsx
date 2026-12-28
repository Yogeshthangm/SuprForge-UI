"use client"

import { Bell } from "lucide-react"
import type { ReactNode } from "react"

import { Button, IconButton } from "../components/button"
import { Popover } from "../components/popover"
import { cn } from "../lib/cn"
import { relativeTime } from "./activity-feed"

export interface NotificationItem {
  id: string
  title: ReactNode
  body?: ReactNode
  /** ISO 8601 time. */
  time: string
  unread?: boolean
  href?: string
}

export interface NotificationListProps {
  items: NotificationItem[]
  onMarkRead?: (id: string) => void
  onMarkAllRead?: () => void
  emptyText?: string
  /**
   * The reference time for the relative labels. Default: now at render, which differs between server and browser, so
   * pass it when the list is server-rendered (hydration would otherwise mismatch).
   */
  now?: Date | number
  className?: string
}

/** A list of notifications; an unread row has a dot and `data-unread`. Rows with `href` are links. */
export function NotificationList({
  items,
  onMarkRead,
  onMarkAllRead,
  emptyText = "No notifications",
  now,
  className,
}: NotificationListProps) {
  const anyUnread = items.some((i) => i.unread)
  return (
    <div
      data-slot="notification-list"
      className={cn("flex flex-col", className)}
    >
      {onMarkAllRead ? (
        <div className="flex justify-end border-b border-border px-2 py-1">
          <Button
            variant="ghost"
            size="sm"
            aria-disabled={anyUnread ? undefined : true}
            className="aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
            onClick={() => {
              if (anyUnread) onMarkAllRead()
            }}
          >
            Mark all as read
          </Button>
        </div>
      ) : null}
      {items.length === 0 ? (
        <p className="text-fg-muted p-4 text-center text-sm">{emptyText}</p>
      ) : (
        <ul className="max-h-96 overflow-y-auto">
          {items.map((n) => {
            const content = (
              <>
                <span
                  aria-hidden="true"
                  className={cn(
                    "rounded-pill mt-1.5 size-2 shrink-0",
                    n.unread ? "bg-accent" : "bg-transparent"
                  )}
                />
                <span className="flex min-w-0 flex-1 flex-col gap-0.5 text-start">
                  <span className="text-fg font-control text-sm">
                    {n.unread ? (
                      <span className="sr-only">Unread: </span>
                    ) : null}
                    {n.title}
                  </span>
                  {n.body ? (
                    <span className="text-fg-muted text-xs">{n.body}</span>
                  ) : null}
                  <time dateTime={n.time} className="text-fg-subtle text-xs">
                    {relativeTime(
                      n.time,
                      now === undefined ? new Date() : new Date(now)
                    )}
                  </time>
                </span>
              </>
            )
            const row =
              "hover:bg-accent-soft focus-visible:ring-2 focus-visible:ring-ring flex w-full gap-2 px-3 py-2 outline-none"
            return (
              <li
                key={n.id}
                data-unread={n.unread ? "true" : undefined}
                className="border-b border-border last:border-b-0"
              >
                {n.href ? (
                  <a
                    href={n.href}
                    className={row}
                    onClick={() => (n.unread ? onMarkRead?.(n.id) : undefined)}
                  >
                    {content}
                  </a>
                ) : (
                  <button
                    type="button"
                    className={row}
                    onClick={() => (n.unread ? onMarkRead?.(n.id) : undefined)}
                  >
                    {content}
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

export interface NotificationMenuProps extends Omit<
  NotificationListProps,
  "className"
> {
  unreadCount: number
  viewAllHref?: string
  align?: "start" | "center" | "end"
}

/** A bell button with an unread count badge that opens the notification list in a popover. */
export function NotificationMenu({
  unreadCount,
  viewAllHref,
  align = "end",
  ...list
}: NotificationMenuProps) {
  const name =
    unreadCount > 0 ? `Notifications, ${unreadCount} unread` : "Notifications"
  return (
    <Popover
      align={align}
      padding="none"
      width="22rem"
      label="Notifications"
      trigger={
        <IconButton label={name} variant="ghost" className="relative">
          <Bell aria-hidden="true" />
          {unreadCount > 0 ? (
            <span
              aria-hidden="true"
              data-slot="notification-count"
              className="bg-danger text-bg rounded-pill absolute -top-1 -right-1 inline-flex min-w-4 items-center justify-center px-1 text-[10px] leading-4"
            >
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          ) : null}
        </IconButton>
      }
    >
      <NotificationList {...list} />
      {viewAllHref ? (
        <div className="border-t border-border p-2 text-center">
          <a
            href={viewAllHref}
            className="text-accent-text rounded-control px-2 py-1 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            View all
          </a>
        </div>
      ) : null}
    </Popover>
  )
}
