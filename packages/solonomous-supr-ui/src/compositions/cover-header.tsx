import type { ReactNode } from "react"

import { cn } from "../lib/cn"

export interface CoverHeaderProps {
  /** The cover image (an `img`, `next/image`); a tinted band shows without it. */
  cover?: ReactNode
  /** An Avatar or logo that overlaps the cover's bottom edge. */
  avatar?: ReactNode
  title: ReactNode
  titleSoft?: ReactNode
  /** A muted line under the title. */
  meta?: ReactNode
  badges?: ReactNode
  actions?: ReactNode
  /** Heading level of the title: 1 (default) or 2 when the page already has an `h1` (PageHeader). */
  headingLevel?: 1 | 2
  className?: string
}

/** The head of a detail page: a cover band, an overlapping avatar, the page `h1`, meta, badges and actions. */
export function CoverHeader({
  cover,
  avatar,
  title,
  titleSoft,
  meta,
  badges,
  actions,
  headingLevel = 1,
  className,
}: CoverHeaderProps) {
  const Heading = headingLevel === 2 ? "h2" : "h1"
  return (
    <header
      data-slot="cover-header"
      className={cn("rounded-card bg-surface overflow-hidden", className)}
    >
      <div
        data-slot="cover-header-cover"
        className="bg-surface-3 h-32 w-full overflow-hidden sm:h-40 [&>*]:size-full [&>*]:object-cover"
      >
        {cover}
      </div>
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3 px-6 pb-5">
        <div className="flex min-w-0 items-end gap-4">
          {avatar ? (
            <div
              data-slot="cover-header-avatar"
              className="border-surface rounded-pill -mt-10 shrink-0 border-4"
            >
              {avatar}
            </div>
          ) : null}
          <div className="flex min-w-0 flex-col gap-1 pt-3">
            <Heading className="font-display text-fg text-2xl leading-tight font-semibold">
              {title}
              {titleSoft ? (
                <>
                  {" "}
                  <span className="text-fg-muted font-normal">{titleSoft}</span>
                </>
              ) : null}
            </Heading>
            {meta ? (
              <p data-slot="cover-header-meta" className="text-fg-muted text-sm">
                {meta}
              </p>
            ) : null}
            {badges ? (
              <div className="flex flex-wrap items-center gap-1.5">{badges}</div>
            ) : null}
          </div>
        </div>
        {actions ? (
          <div className="flex flex-wrap items-center gap-2">{actions}</div>
        ) : null}
      </div>
    </header>
  )
}
