import type { ReactNode } from "react"

import { cn } from "../lib/cn"

export interface EmptyStateProps {
  title: string
  description?: ReactNode
  /** A decorative icon (hidden from assistive technology). */
  icon?: ReactNode
  /** The next step: a button or link. */
  action?: ReactNode
  /**
   * Heading level of the title. Default variant: 2 (the page's `h1` comes from `PageHeader`). Panel variant: the
   * title is a plain `div` (as in ui-v1, so it never collides with a page heading) unless a level is passed.
   */
  headingLevel?: 2 | 3 | 4
  /**
   * `default`: the dashed outline. `panel`: the old ui-v1 `EmptyState variant="panel"` (ui-v1 `Empty`): roomy and
   * centred, with no border and no fill, so it draws no box of its own: it sits inside whatever holds it (a table's
   * wrapper after the header, a Card, the page). For an empty list or a whole empty page.
   */
  variant?: "default" | "panel"
  className?: string
}

/**
 * Nothing to show yet (no records, no search results, first run). Say what is missing and offer the next step.
 * It is static content, not a live region: screen readers meet it when they reach it.
 */
export function EmptyState({
  title,
  description,
  icon,
  action,
  headingLevel,
  variant = "default",
  className,
}: EmptyStateProps) {
  if (variant === "panel")
    return (
      <PanelEmptyState
        {...{ title, description, icon, action, headingLevel, className }}
      />
    )
  const Heading = `h${headingLevel ?? 2}` as const
  return (
    <section
      data-slot="empty-state"
      aria-label={title}
      className={cn(
        "rounded-surface text-fg flex flex-col items-center gap-3 px-6 py-12 text-center",
        "border border-dashed border-border",
        className
      )}
    >
      {icon ? (
        <span
          aria-hidden
          className="bg-surface-2 text-fg-muted inline-flex size-12 items-center justify-center rounded-full [&>svg]:size-6"
        >
          {icon}
        </span>
      ) : null}
      <Heading className="text-base font-semibold">{title}</Heading>
      {description ? (
        <p className="text-fg-muted max-w-sm text-sm">{description}</p>
      ) : null}
      {action ? <div className="mt-1">{action}</div> : null}
    </section>
  )
}

/**
 * The ui-v1 empty panel: roomy (p-6, md:p-12, gap-6), a text-lg title, a relaxed description, an icon tile of size-10.
 * No border and no fill (P4b-1): ui-v1 `Empty` is `border-dashed` with no border width, which draws nothing, so a panel
 * after a table header or in a Card does not nest a box in the table's wrapper or the Card.
 */
function PanelEmptyState({
  title,
  description,
  icon,
  action,
  headingLevel,
  className,
}: Omit<EmptyStateProps, "variant">) {
  const Title = headingLevel ? (`h${headingLevel}` as const) : "div"
  return (
    <section
      data-slot="empty-state"
      data-variant="panel"
      aria-label={title}
      className={cn(
        "rounded-surface text-fg flex min-w-0 flex-1 flex-col items-center justify-center gap-6 p-6 text-center text-balance md:p-12",
        className
      )}
    >
      <div className="flex max-w-sm flex-col items-center gap-2 text-center">
        {icon ? (
          <span
            aria-hidden
            data-slot="empty-state-icon"
            className="bg-bg-subtle text-fg mb-2 inline-flex size-10 shrink-0 items-center justify-center rounded-lg [&_svg]:pointer-events-none [&_svg]:shrink-0 [&>svg]:size-6"
          >
            {icon}
          </span>
        ) : null}
        <Title
          data-slot="empty-state-title"
          className="text-lg font-medium tracking-tight"
        >
          {title}
        </Title>
        {description ? (
          <div
            data-slot="empty-state-description"
            className="text-fg-muted [&>a:hover]:text-accent-text text-sm/relaxed [&>a]:underline [&>a]:underline-offset-4"
          >
            {description}
          </div>
        ) : null}
      </div>
      {action ? (
        <div
          data-slot="empty-state-content"
          className="flex w-full max-w-sm min-w-0 flex-col items-center gap-4 text-sm text-balance"
        >
          {action}
        </div>
      ) : null}
    </section>
  )
}
