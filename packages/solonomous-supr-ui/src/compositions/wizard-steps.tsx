"use client"

import { Check } from "lucide-react"
import { cloneElement, isValidElement, type ReactElement } from "react"

import { cn } from "../lib/cn"

/**
 * WizardSteps: the numbered step list above a multi-step form. A finished step is a button back to it; the current
 * step carries `aria-current="step"`; a step not reached yet is plain text. Ported from the old HRMS component with the
 * same three states, screen-reader "Step n of m", "(done) — go back" label and bar above each step, on pack tokens.
 */
export interface WizardStepMeta {
  /** Overrides the index rule: `done` (a button or link back to it), `current`, `upcoming`. */
  status?: "done" | "current" | "upcoming"
  /** The step is a link to this address. */
  href?: string
  /** The step is this element (a router `<Link href />`), given the step classes and the step text. Takes precedence over `href`. */
  render?: ReactElement
}

export interface WizardStepsProps {
  steps: readonly string[]
  /** The current step, 0-based. */
  current: number
  /** Called with a finished step's index when the person goes back to it; without it, finished steps are plain. */
  onPick?: (index: number) => void
  className?: string
  /**
   * Per-step data, parallel to `steps` (`undefined` entries keep today's behaviour): `status` replaces the index rule
   * (`i < current` done, `i === current` current), `href` / `render` make the step a link.
   */
  stepMeta?: readonly (WizardStepMeta | undefined)[]
  /**
   * `default`: the numbered circles. `bar`: a segmented progress bar (one segment per step, filled for done and current
   * steps) with the step labels below it.
   */
  appearance?: "default" | "bar"
}

export function WizardSteps({
  steps,
  current,
  onPick,
  className,
  stepMeta,
  appearance = "default",
}: WizardStepsProps) {
  return (
    <ol
      aria-label="Steps"
      className={cn("grid gap-2 text-[13px]", className)}
      style={{
        gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))`,
      }}
    >
      {steps.map((title, i) => {
        const meta = stepMeta?.[i]
        const state =
          meta?.status !== undefined
            ? meta.status === "upcoming"
              ? "next"
              : meta.status
            : i < current
              ? "done"
              : i === current
                ? "current"
                : "next"
        const bar = appearance === "bar"
        const body = bar ? (
          <>
            <span
              aria-hidden
              data-slot="wizard-step-segment"
              className={cn(
                "rounded-pill block h-1.5 w-full",
                state === "next" ? "bg-surface-2" : "bg-accent"
              )}
            />
            <span
              className={
                state === "next" ? "text-fg-muted" : "text-fg font-semibold"
              }
            >
              {title}
            </span>
          </>
        ) : (
          <>
            <span
              className={cn(
                "rounded-pill flex size-7 shrink-0 items-center justify-center text-xs font-semibold",
                state === "next"
                  ? "bg-surface-2 text-fg-muted"
                  : "text-on-fill bg-fill"
              )}
            >
              {state === "done" ? (
                <Check className="size-4" aria-hidden />
              ) : (
                i + 1
              )}
            </span>
            <span
              className={
                state === "next" ? "text-fg-muted" : "text-fg font-semibold"
              }
            >
              {title}
            </span>
          </>
        )
        const linkClass = bar
          ? "rounded-control flex w-full flex-col gap-1.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          : "rounded-control flex flex-col gap-2 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:flex-row sm:items-center"
        const stepText = (
          <span className="sr-only">{`Step ${i + 1} of ${steps.length}${state === "done" ? " (done)" : ""}:`}</span>
        )
        return (
          <li
            key={title}
            aria-current={state === "current" ? "step" : undefined}
            className={cn(
              bar
                ? "flex flex-col gap-1.5"
                : "flex flex-col gap-2 border-t-4 pt-2 sm:flex-row sm:items-center",
              !bar && (state === "next" ? "border-border" : "border-accent")
            )}
          >
            {meta?.render && isValidElement<{ className?: string }>(meta.render) ? (
              cloneElement(meta.render, {
                className: cn(linkClass, meta.render.props.className),
                children: (
                  <>
                    {stepText}
                    {body}
                  </>
                ),
              } as Record<string, unknown>)
            ) : meta?.href !== undefined ? (
              <a href={meta.href} className={linkClass}>
                {stepText}
                {body}
              </a>
            ) : state === "done" && onPick ? (
              <button
                type="button"
                onClick={() => onPick(i)}
                aria-label={`Step ${i + 1}: ${title} (done) — go back`}
                className={bar ? linkClass : "rounded-control flex flex-col gap-2 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:flex-row sm:items-center"}
              >
                {body}
              </button>
            ) : (
              <span className={bar ? "flex flex-col gap-1.5" : "flex flex-col gap-2 sm:flex-row sm:items-center"}>
                {stepText}
                {body}
              </span>
            )}
          </li>
        )
      })}
    </ol>
  )
}
