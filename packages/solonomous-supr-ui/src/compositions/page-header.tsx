import { ArrowLeft } from "lucide-react"
import type { MouseEvent, ReactNode } from "react"

import { Breadcrumbs, type BreadcrumbItem } from "../components/breadcrumbs"
import { cn } from "../lib/cn"

export interface PageHeaderProps {
  /** The page's `h1`. */
  title: ReactNode
  description?: ReactNode
  breadcrumbs?: BreadcrumbItem[]
  /** Right-aligned actions (buttons); they wrap under the title on narrow screens. */
  actions?: ReactNode
  /** A status badge or similar, shown beside the title. */
  status?: ReactNode
  className?: string
  /** A small line above the title. */
  eyebrow?: ReactNode
  /** A second part of the title in a light weight (the two-weight heading, as in Panel). */
  titleSoft?: ReactNode
  /** A back link above the title. With `onBack` too, a click calls `onBack` instead of following the link. */
  backHref?: string
  /** Text of the back link. Default "Back". */
  backLabel?: string
  /** Called by the back link; without `backHref` the back control is a button (for browser history). */
  onBack?: () => void
  /** `page` (default) is the page `h1`; `section` is an `h2` in a smaller type for a block inside a page. */
  level?: "page" | "section"
  /** A single trailing action (a "See all" link), shown with `actions`. */
  action?: ReactNode
}

/*
 * Theme tokens (P4b-1), each read with its pre-P4b-1 value as the fallback (Atlas and WebAlly glass leave them unset):
 *   h1           --sf-page-title-size (--sf-text-2xl), -weight (600), -leading (1.25 = leading-tight)
 *   description  --sf-page-description-size (--sf-text-sm), -leading (1.25/0.875), -color (--sf-fg-muted),
 *                -max-w (65ch = max-w-prose)
 *   title row    --sf-page-header-align (flex-start): where the actions sit against a tall title block
 * SuprWorks sets the ui-v1 page head: 28 px regular h1 on a 1.5 line, 13 px fg-subtle description, no cap, flex-end.
 * P7 (F2e): the two gaps are optional tokens too, fallback today's 12 px (gap-3, gap-y-3):
 *   --sf-page-header-gap      breadcrumbs to the title row. SuprWorks: ui-v1's crumbs `mb-2` (8 px).
 *   --sf-page-header-row-gap  the actions under the title block once they wrap (a phone). SuprWorks: ui-v1's row
 *                             `flex-wrap gap-4` (16 px).
 * The header gap is an arbitrary property, which Tailwind orders before the utilities, so a consumer's `gap-*` wins.
 */
const TITLE =
  "font-display text-fg tracking-tight text-[length:var(--sf-page-title-size,var(--sf-text-2xl))] leading-[var(--sf-page-title-leading,1.25)] [font-weight:var(--sf-page-title-weight,600)]"
// `level="section"`: the card title look (the kit's heading role), not the page title size.
const SECTION_TITLE =
  "font-display text-fg text-[length:var(--sf-card-title-size,var(--sf-text-base))] leading-[var(--sf-card-title-leading,1.375)] [font-weight:var(--sf-card-title-weight,600)]"
const DESCRIPTION =
  "text-[length:var(--sf-page-description-size,var(--sf-text-sm))] leading-[var(--sf-page-description-leading,calc(1.25/0.875))] text-[color:var(--sf-page-description-color,var(--sf-fg-muted))] max-w-[var(--sf-page-description-max-w,65ch)]"

/**
 * Page title block: breadcrumbs, the page `h1`, a description and the primary actions. One `h1` per page: use this once,
 * at the top of the page content (the app shell's header carries no heading).
 */
export function PageHeader({
  title,
  description,
  breadcrumbs,
  actions,
  status,
  className,
  eyebrow,
  titleSoft,
  backHref,
  backLabel = "Back",
  onBack,
  level = "page",
  action,
}: PageHeaderProps) {
  const Heading = level === "section" ? "h2" : "h1"
  const Root = level === "section" ? "div" : "header"
  const hasBack = backHref !== undefined || onBack !== undefined
  const backClass =
    "text-fg-muted hover:text-fg focus-visible:ring-ring rounded-control inline-flex w-fit items-center gap-1 text-sm outline-none focus-visible:ring-2"
  const backBody = (
    <>
      <ArrowLeft aria-hidden="true" className="size-4" />
      {backLabel}
    </>
  )
  return (
    <Root
      data-slot="page-header"
      className={cn(
        "flex flex-col [gap:var(--sf-page-header-gap,calc(var(--spacing)*3))]",
        className
      )}
    >
      {hasBack ? (
        backHref !== undefined ? (
          <a
            href={backHref}
            data-slot="page-header-back"
            className={backClass}
            onClick={
              onBack
                ? (event: MouseEvent<HTMLAnchorElement>) => {
                    // A modified or non-primary click keeps the browser's link behaviour (new tab, new window).
                    if (
                      event.metaKey ||
                      event.ctrlKey ||
                      event.shiftKey ||
                      event.altKey ||
                      event.button !== 0
                    )
                      return
                    event.preventDefault()
                    onBack()
                  }
                : undefined
            }
          >
            {backBody}
          </a>
        ) : (
          <button
            type="button"
            data-slot="page-header-back"
            className={backClass}
            onClick={onBack}
          >
            {backBody}
          </button>
        )
      ) : null}
      {breadcrumbs && breadcrumbs.length > 0 ? (
        <Breadcrumbs items={breadcrumbs} />
      ) : null}
      <div className="flex flex-wrap [align-items:var(--sf-page-header-align,flex-start)] justify-between gap-x-4 gap-y-[var(--sf-page-header-row-gap,calc(var(--spacing)*3))]">
        <div className="flex min-w-0 flex-col gap-1">
          {eyebrow ? (
            <p
              data-slot="page-header-eyebrow"
              className="text-fg-muted text-xs font-medium"
            >
              {eyebrow}
            </p>
          ) : null}
          <div className="flex flex-wrap items-center gap-2">
            <Heading className={level === "section" ? SECTION_TITLE : TITLE}>
              {title}
              {titleSoft ? (
                <>
                  {" "}
                  <span
                    data-slot="page-header-title-soft"
                    className="text-fg-muted font-normal"
                  >
                    {titleSoft}
                  </span>
                </>
              ) : null}
            </Heading>
            {status}
          </div>
          {description ? <p className={DESCRIPTION}>{description}</p> : null}
        </div>
        {actions || action ? (
          <div className="flex flex-wrap items-center gap-2">
            {actions}
            {action}
          </div>
        ) : null}
      </div>
    </Root>
  )
}
