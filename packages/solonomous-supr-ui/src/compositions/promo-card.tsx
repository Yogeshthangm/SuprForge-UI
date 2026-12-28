import type { ReactNode } from "react"

import { cn } from "../lib/cn"

export interface PromoCardProps {
  title: ReactNode
  body?: ReactNode
  /** A button or link. */
  action?: ReactNode
  /** An illustration or image. */
  media?: ReactNode
  /** Heading level of the title. Default 3. */
  headingLevel?: 2 | 3 | 4
  className?: string
}

function Heading({
  level,
  children,
}: {
  level: 2 | 3 | 4
  children: ReactNode
}) {
  const Tag = level === 2 ? "h2" : level === 4 ? "h4" : "h3"
  return (
    <Tag className="font-display text-fg text-base leading-snug font-semibold">
      {children}
    </Tag>
  )
}

/** A small promotional tile: an optional image, a title, text and one action. */
export function PromoCard({
  title,
  body,
  action,
  media,
  headingLevel = 3,
  className,
}: PromoCardProps) {
  return (
    <section
      data-slot="promo-card"
      className={cn(
        "rounded-card bg-surface-2 text-fg flex flex-col gap-3 p-5",
        className
      )}
    >
      {media ? (
        <div data-slot="promo-card-media" className="[&>*]:max-w-full">
          {media}
        </div>
      ) : null}
      <Heading level={headingLevel}>{title}</Heading>
      {body ? <p className="text-fg-muted text-sm">{body}</p> : null}
      {action ? <div className="mt-auto">{action}</div> : null}
    </section>
  )
}

/** The wide variant of `PromoCard`: the text at the start, the image at the end, the action beside them from `sm`. */
export function PromoBanner({
  title,
  body,
  action,
  media,
  headingLevel = 3,
  className,
}: PromoCardProps) {
  return (
    <section
      data-slot="promo-banner"
      className={cn(
        "rounded-card bg-surface-2 text-fg flex flex-col gap-4 p-5 sm:flex-row sm:items-center",
        className
      )}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <Heading level={headingLevel}>{title}</Heading>
        {body ? <p className="text-fg-muted text-sm">{body}</p> : null}
      </div>
      {media ? (
        <div data-slot="promo-banner-media" className="shrink-0 [&>*]:max-w-full">
          {media}
        </div>
      ) : null}
      {action ? <div className="shrink-0">{action}</div> : null}
    </section>
  )
}
