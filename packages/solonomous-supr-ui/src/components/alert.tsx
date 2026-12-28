import type { HTMLAttributes, ReactNode } from "react"

import { cn } from "../lib/cn"

export type AlertTone = "neutral" | "danger" | "warning" | "success" | "info"

export interface AlertProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "title" | "role"
> {
  tone?: AlertTone
  /** `compact`: a single-line inline note (small padding, small icon, `text-xs`); danger stays `role="alert"`. Default `default`. */
  size?: "default" | "compact"
  title?: ReactNode
  /** Decorative leading icon (hidden from assistive technology; the title and text carry the meaning). */
  icon?: ReactNode
  children?: ReactNode
}

/*
 * Status notice. Colours come from the contract status tokens; danger additionally reads the optional SuprWorks error
 * notice tokens `--sf-notice-error-{bg,border,title,text}` with the contract danger roles as the fallback, so a theme
 * that leaves them unset renders the plain danger notice. Info reads `--sf-notice-info-{bg,border,title,text}` the same way,
 * and every notice the skin's surface (`--sf-surface-sheen`, `--sf-surface-shadow`).
 */
const TONE: Record<AlertTone, { box: string; title: string; text: string }> = {
  neutral: {
    box: "bg-surface-2 border-border",
    title: "text-fg",
    text: "text-fg-muted",
  },
  danger: {
    box: "bg-[var(--sf-notice-error-bg,var(--sf-danger-soft))] border-[var(--sf-notice-error-border,var(--sf-danger-border,var(--sf-danger)))]",
    title: "text-[var(--sf-notice-error-title,var(--sf-danger-text))]",
    text: "text-[var(--sf-notice-error-text,var(--sf-danger-text))]",
  },
  warning: {
    box: "bg-warning-soft border-warning",
    title: "text-warning-text",
    text: "text-warning-text",
  },
  success: {
    box: "bg-success-soft border-success",
    title: "text-success-text",
    text: "text-success-text",
  },
  info: {
    box: "bg-[var(--sf-notice-info-bg,var(--sf-info-soft))] border-[var(--sf-notice-info-border,var(--sf-info))]",
    title: "text-[var(--sf-notice-info-title,var(--sf-info-text))]",
    text: "text-[var(--sf-notice-info-text,var(--sf-info-text))]",
  },
}

/** `role="alert"` (assertive) for danger and warning; `role="status"` (polite) for the rest. */
export function Alert({
  tone = "neutral",
  size,
  title,
  icon,
  children,
  className,
  ...props
}: AlertProps) {
  const t = TONE[tone]
  const compact = size === "compact"
  return (
    <div
      data-slot="alert"
      {...props}
      data-tone={tone}
      role={tone === "danger" || tone === "warning" ? "alert" : "status"}
      className={cn(
        compact
          ? "rounded-surface flex items-center gap-2 border px-2.5 py-1.5 text-xs"
          : "rounded-surface flex items-start gap-3 border p-3 text-sm",
        "[background-image:var(--sf-surface-sheen,none)] shadow-[var(--sf-surface-shadow,0_0_#0000)]",
        t.box,
        className
      )}
    >
      {icon ? (
        <span aria-hidden="true" className={cn(
            compact
              ? "inline-flex shrink-0 [&_svg]:size-3.5"
              : "mt-0.5 shrink-0",
            t.title
          )}>
          {icon}
        </span>
      ) : null}
      <div
        className={
          compact
            ? "flex min-w-0 flex-wrap items-baseline gap-x-1.5"
            : "flex min-w-0 flex-col gap-0.5"
        }
      >
        {title ? (
          <p data-slot="alert-title" className={cn("font-medium", t.title)}>
            {title}
          </p>
        ) : null}
        {children ? (
          <div data-slot="alert-description" className={t.text}>
            {children}
          </div>
        ) : null}
      </div>
    </div>
  )
}
