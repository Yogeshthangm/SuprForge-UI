import { ChevronRight } from "lucide-react"
import type { ReactElement } from "react"
import { cloneElement } from "react"

import { cn } from "../lib/cn"

export interface BreadcrumbItem {
  label: string
  href?: string
  /**
   * Render this link as another element, for client navigation: `render={<Link href="/people" />}` (`next/link`). The
   * element gets the item's `href`, class and label as children. Default: a plain `<a>`.
   */
  render?: ReactElement
}

/*
 * P7 (F2e, employee detail breadcrumb): optional tokens, each read with today's class as the fallback (Atlas and WebAlly
 * glass leave them unset, so they render as before):
 *   --sf-breadcrumb-px              link and current-page side padding (fallback px-1, 4 px)
 *   --sf-breadcrumb-gap, -gap-sm    the space between a label and its chevron and between items, below and from sm
 *                                   (fallback gap-1, 4 px; -gap-sm falls back to -gap)
 *   --sf-breadcrumb-current-weight  the current page's weight (fallback 500, font-medium)
 *   --sf-breadcrumb-separator-fg    the chevron's colour (fallback fg-subtle)
 * SuprWorks sets ui-v1's breadcrumb.tsx: links with no padding, `gap-1.5 sm:gap-2.5` (the separator is its own item
 * there, so the same gap sits on both sides of it), a `font-normal` page and the separator in the list's muted colour.
 * The padding is an arbitrary property, which Tailwind orders before the utilities, so a link element's own `px-*` wins.
 */
const PAD = "[padding-inline:var(--sf-breadcrumb-px,calc(var(--spacing)*1))]"
const GAP =
  "gap-[var(--sf-breadcrumb-gap,calc(var(--spacing)*1))] sm:gap-[var(--sf-breadcrumb-gap-sm,var(--sf-breadcrumb-gap,calc(var(--spacing)*1)))]"
const LINK = `rounded-nav hover:text-fg ${PAD} focus-visible:outline-2 focus-visible:outline-ring`

/** The passed link element with the item's href and label; its own `className` is kept and merged with the pack's. */
function linkElement(
  element: ReactElement<{ href?: string; className?: string }>,
  href: string,
  label: string
) {
  return cloneElement(
    element,
    { href, className: cn(LINK, element.props.className) },
    label
  )
}

/** Breadcrumbs: nav landmark + ordered list; the last item is the current page. */
export function Breadcrumbs({
  items,
  className,
  linkComponent,
}: {
  items: BreadcrumbItem[]
  className?: string
  /** One link element for every linked item (`<Link />`); an item's own `render` wins. It receives `href`. */
  linkComponent?: ReactElement
}) {
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol
        className={cn("text-fg-muted flex flex-wrap items-center text-sm", GAP)}
      >
        {items.map((item, i) => {
          const last = i === items.length - 1
          return (
            <li
              key={`${item.label}-${i}`}
              className={cn("inline-flex items-center", GAP)}
            >
              {item.href && !last ? (
                (item.render ?? linkComponent) ? (
                  linkElement(
                    (item.render ?? linkComponent) as ReactElement<{
                      href?: string
                      className?: string
                    }>,
                    item.href,
                    item.label
                  )
                ) : (
                  <a href={item.href} className={LINK}>
                    {item.label}
                  </a>
                )
              ) : (
                <span
                  className={cn(
                    PAD,
                    last &&
                      "text-fg [font-weight:var(--sf-breadcrumb-current-weight,500)]"
                  )}
                  {...(last ? { "aria-current": "page" as const } : {})}
                >
                  {item.label}
                </span>
              )}
              {!last ? (
                <ChevronRight
                  aria-hidden
                  className="size-3.5 text-[color:var(--sf-breadcrumb-separator-fg,var(--sf-fg-subtle))]"
                />
              ) : null}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
