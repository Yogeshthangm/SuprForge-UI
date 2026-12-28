import { ChevronRight } from "lucide-react"
import {
  cloneElement,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from "react"

import { cn } from "../lib/cn"

export interface ItemListProps {
  /** Names the list for assistive technology. */
  "aria-label": string
  /** Thin dividers between rows. Default true. */
  divided?: boolean
  className?: string
  children?: ReactNode
}

/** A `ul` of `ListRow`s. */
export function ItemList({
  "aria-label": ariaLabel,
  divided = true,
  className,
  children,
}: ItemListProps) {
  return (
    <ul
      data-slot="item-list"
      aria-label={ariaLabel}
      className={cn(
        "flex flex-col",
        divided && "divide-border-subtle divide-y",
        className
      )}
    >
      {children}
    </ul>
  )
}

export interface ListRowProps {
  /** An avatar or an icon tile at the start. */
  leading?: ReactNode
  title: ReactNode
  /** A muted line under the title. */
  meta?: ReactNode
  /** Badges after the meta line. */
  badges?: ReactNode
  /** At the end; stays clickable above a stretched link. */
  trailing?: ReactNode
  /** The whole row becomes a link (the title is the anchor) with a trailing chevron. */
  href?: string
  /** The link element an app supplies (`<Link />`), cloned with the row classes and the title as children. */
  linkRender?: ReactElement
  /** The whole row becomes a button (the title is the button). Ignored when a link is given. */
  onClick?: () => void
  className?: string
}

// The title carries the overlay that stretches over the row; the rest stays above it where it must be clickable.
const ACTION =
  "text-left outline-none after:absolute after:inset-0 after:content-['']"
const ROW_ACTIVE =
  "relative hover:bg-surface-2 transition-colors duration-(--sf-duration-fast) has-[[data-slot=list-row-action]:focus-visible]:ring-2 has-[[data-slot=list-row-action]:focus-visible]:ring-ring has-[[data-slot=list-row-action]:focus-visible]:ring-inset forced-colors:has-[[data-slot=list-row-action]:focus-visible]:outline-2 forced-colors:has-[[data-slot=list-row-action]:focus-visible]:outline-[color:CanvasText]"

/** One row of an `ItemList`: leading, a title with meta and badges, trailing, and an optional link or button for the whole row. */
export function ListRow({
  leading,
  title,
  meta,
  badges,
  trailing,
  href,
  linkRender,
  onClick,
  className,
}: ListRowProps) {
  const isLink = href !== undefined || linkRender !== undefined
  const active = isLink || onClick !== undefined
  let heading: ReactNode = title
  if (isLink) {
    const props = {
      "data-slot": "list-row-action",
      className: cn(
        ACTION,
        isValidElement<{ className?: string }>(linkRender) &&
          linkRender.props.className
      ),
      ...(href !== undefined ? { href } : {}),
      children: title,
    }
    heading = isValidElement(linkRender) ? (
      cloneElement(linkRender, props as Record<string, unknown>)
    ) : (
      <a {...props} />
    )
  } else if (onClick) {
    heading = (
      <button
        type="button"
        data-slot="list-row-action"
        onClick={onClick}
        className={ACTION}
      >
        {title}
      </button>
    )
  }
  return (
    <li
      data-slot="list-row"
      className={cn(
        "flex items-center gap-3 px-4 py-3",
        active && ROW_ACTIVE,
        className
      )}
    >
      {leading ? (
        <div data-slot="list-row-leading" className="relative z-10 shrink-0">
          {leading}
        </div>
      ) : null}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div
          data-slot="list-row-title"
          className="text-fg min-w-0 text-sm font-medium"
        >
          {heading}
        </div>
        {meta ? (
          <div
            data-slot="list-row-meta"
            className="text-fg-muted relative z-10 text-xs"
          >
            {meta}
          </div>
        ) : null}
        {badges ? (
          <div
            data-slot="list-row-badges"
            className="relative z-10 flex flex-wrap items-center gap-1.5"
          >
            {badges}
          </div>
        ) : null}
      </div>
      {trailing ? (
        <div data-slot="list-row-trailing" className="relative z-10 shrink-0">
          {trailing}
        </div>
      ) : null}
      {isLink ? (
        <ChevronRight
          aria-hidden="true"
          data-slot="list-row-chevron"
          className="text-fg-subtle size-4 shrink-0"
        />
      ) : null}
    </li>
  )
}
