import { useId, type ReactNode } from "react"

import { CardContent, CardHeader, cardClass } from "../components/card"
import { cn } from "../lib/cn"

export interface PanelProps {
  /** The heading. */
  title: ReactNode
  /** A second part of the title in a light weight (the two-weight heading). */
  titleSoft?: ReactNode
  /** A small line above the title. */
  eyebrow?: ReactNode
  /** Top-right slot (a button or link). */
  action?: ReactNode
  /** Heading level of the title: 2 (default) or 3. */
  headingLevel?: 2 | 3
  className?: string
  children?: ReactNode
}

/** A titled section on a card: a labelled region with an eyebrow, a two-weight title and an action slot. */
export function Panel({
  title,
  titleSoft,
  eyebrow,
  action,
  headingLevel = 2,
  className,
  children,
}: PanelProps) {
  const id = useId()
  const Heading = headingLevel === 3 ? "h3" : "h2"
  return (
    <section
      data-slot="panel"
      aria-labelledby={id}
      className={cn(cardClass(), className)}
    >
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-1">
            {eyebrow ? (
              <p
                data-slot="panel-eyebrow"
                className="text-fg-muted text-xs font-medium"
              >
                {eyebrow}
              </p>
            ) : null}
            <Heading
              id={id}
              data-slot="panel-title"
              className="font-display text-fg text-[length:var(--sf-card-title-size,var(--sf-text-base))] leading-[var(--sf-card-title-leading,1.375)] [font-weight:var(--sf-card-title-weight,600)]"
            >
              {title}
              {titleSoft ? (
                <>
                  {" "}
                  <span
                    data-slot="panel-title-soft"
                    className="text-fg-muted font-normal"
                  >
                    {titleSoft}
                  </span>
                </>
              ) : null}
            </Heading>
          </div>
          {action ? (
            <div data-slot="panel-action" className="shrink-0">
              {action}
            </div>
          ) : null}
        </div>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </section>
  )
}
