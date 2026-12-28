import type { ReactNode } from "react"

import { cn } from "../lib/cn"

export interface HeroCardProps {
  eyebrow?: ReactNode
  title: ReactNode
  /** A second part of the title in a light weight. */
  titleSoft?: ReactNode
  body?: ReactNode
  /**
   * The background image (an `img`, `next/image`) for `tone="photo"` only: it fills the card under a scrim. The brand tone
   * ignores it, because on-accent text over a photo has no guaranteed contrast.
   */
  media?: ReactNode
  chips?: ReactNode
  actions?: ReactNode
  /** `brand` (default) is the accent fill; `photo` lays a readable scrim over `media`. */
  tone?: "brand" | "photo"
  /** Heading level of the title. Default 2. */
  headingLevel?: 2 | 3
  className?: string
}

/** A large feature card with an eyebrow, a two-weight title, body text, chips and actions, on the accent or over a photo. */
export function HeroCard({
  eyebrow,
  title,
  titleSoft,
  body,
  media,
  chips,
  actions,
  tone = "brand",
  headingLevel = 2,
  className,
}: HeroCardProps) {
  const Heading = headingLevel === 3 ? "h3" : "h2"
  const photo = tone === "photo"
  return (
    <section
      data-slot="hero-card"
      data-tone={tone}
      className={cn(
        "rounded-card relative isolate flex min-h-56 flex-col justify-end gap-3 overflow-hidden p-6",
        photo ? "bg-surface text-fg" : "bg-fill text-on-fill",
        className
      )}
    >
      {media && photo ? (
        <div
          data-slot="hero-card-media"
          className="absolute inset-0 -z-20 [&>*]:size-full [&>*]:object-cover"
        >
          {media}
        </div>
      ) : null}
      {photo ? (
        <div
          data-slot="hero-card-scrim"
          aria-hidden="true"
          className="from-surface via-surface/80 to-surface/20 absolute inset-0 -z-10 bg-gradient-to-t"
        />
      ) : null}
      {eyebrow ? (
        <p data-slot="hero-card-eyebrow" className="text-xs font-medium opacity-80">
          {eyebrow}
        </p>
      ) : null}
      <Heading className="font-display text-2xl leading-tight font-semibold">
        {title}
        {titleSoft ? (
          <>
            {" "}
            <span className="font-normal opacity-80">{titleSoft}</span>
          </>
        ) : null}
      </Heading>
      {body ? <p className="max-w-prose text-sm">{body}</p> : null}
      {chips ? (
        <div className="flex flex-wrap items-center gap-2">{chips}</div>
      ) : null}
      {actions ? (
        <div className="flex flex-wrap items-center gap-2">{actions}</div>
      ) : null}
    </section>
  )
}
