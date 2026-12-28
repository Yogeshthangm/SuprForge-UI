import { ArrowDownRight, ArrowUpRight } from "lucide-react"
import type { ReactNode } from "react"

import { cn } from "../lib/cn"
import { materialClass, type Material } from "../lib/material"
import { Sparkline, type ChartTone } from "./sparkline"

/** @deprecated use `Material`. */
export type SurfaceMaterial = Material

export interface KpiCardProps {
  /** A string names the card for assistive technology (`aria-label`); a node is allowed for the HRMS MetricCard. */
  label: ReactNode
  value: ReactNode
  /** A negative number, or a string starting with "-", a Unicode minus or an en dash, is a danger delta by default; zero is neutral; a node needs an explicit `deltaTone`. */
  delta?: ReactNode
  /** `positive` and `negative` are the HRMS MetricCard names for `success` and `danger`. */
  deltaTone?: "success" | "danger" | "neutral" | "positive" | "negative"
  /** `inset` = a small flat tile on `surface-2` (HRMS MetricCard inset); the default is the bordered panel tile. */
  variant?: "inset"
  /** The up/down arrow beside the delta (default true; HRMS MetricCard turns it off). */
  deltaArrow?: boolean
  trend?: number[]
  trendTone?: ChartTone
  icon?: ReactNode
  material?: Material
  className?: string
}

/*
 * Theme tokens read here (Atlas fidelity A12, A13, A14). Each --sf-kpi-* token falls back to the look before round 2,
 * so a theme that does not set it (WebAlly glass) renders exactly as before; the Atlas definition sets the ui-v4
 * `.ui-v4-kpi-card` values. The label colour is an AA text role: ui-v4 uses fg-faint (2.68:1 light, 3.50:1 dark),
 * which the owner's contrast rule does not allow, so Atlas maps it to --sf-fg-subtle.
 *   tile    --sf-kpi-gap (fallback 3 spacing steps; Atlas 2 = 8 px), --sf-kpi-shadow (fallback --sf-shadow-1;
 *           Atlas a zero shadow), radius --sf-radius-card, border --sf-mat-border, solid fill --sf-panel
 *   label   --sf-kpi-label-size (--sf-text-sm; Atlas --sf-text-xs), -weight (500; 600), -leading (1.25/0.875; 1.5),
 *           -case (none; uppercase), -tracking (normal; 0.02em), -color (--sf-fg-muted; --sf-fg-subtle)
 *   value   display face; --sf-kpi-value-size (--sf-text-2xl; Atlas 30 px = font-size 3xl), -weight (600; 700),
 *           -leading (2/1.5; 1.04), -tracking (-0.025em; normal)
 * P4b-1 hooks (the ui-v1 MetricCard under SuprWorks; Atlas and glass leave them unset):
 *   tile    --sf-kpi-padding (fallback 4 spacing steps), --sf-kpi-border-width (1px), --sf-kpi-bg (the solid fill,
 *           --sf-panel)
 *   delta   --sf-kpi-value-gap (value to delta, 1 step), --sf-kpi-delta-size (--sf-text-xs), -leading (1/0.75),
 *           -weight (500), -color (the neutral delta: --sf-fg-muted)
 */
const TILE =
  "flex flex-col rounded-card border-[length:var(--sf-kpi-border-width,1px)] border-[var(--sf-mat-border,var(--sf-border))] p-[var(--sf-kpi-padding,calc(var(--spacing)*4))] gap-[var(--sf-kpi-gap,calc(var(--spacing)*3))] shadow-[var(--sf-kpi-shadow,var(--sf-shadow-1))]"
const DELTA =
  "inline-flex items-center gap-1 tabular-nums text-[length:var(--sf-kpi-delta-size,var(--sf-text-xs))] leading-[var(--sf-kpi-delta-leading,calc(1/0.75))] [font-weight:var(--sf-kpi-delta-weight,500)]"
const LABEL =
  "text-[length:var(--sf-kpi-label-size,var(--sf-text-sm))] [font-weight:var(--sf-kpi-label-weight,500)] leading-[var(--sf-kpi-label-leading,calc(1.25/0.875))] [text-transform:var(--sf-kpi-label-case,none)] tracking-[var(--sf-kpi-label-tracking,normal)] text-[color:var(--sf-kpi-label-color,var(--sf-fg-muted))]"
const VALUE =
  "font-display text-fg tabular-nums text-[length:var(--sf-kpi-value-size,var(--sf-text-2xl))] [font-weight:var(--sf-kpi-value-weight,600)] leading-[var(--sf-kpi-value-leading,calc(2/1.5))] tracking-[var(--sf-kpi-value-tracking,-0.025em)]"

/**
 * The tone of a delta given as a number or a string: below zero (a hyphen, a Unicode minus U+2212 or an en dash in front)
 * is `danger`, zero is `neutral`, anything else is `success`. A node cannot be read, so it stays `success` unless the
 * caller gives `deltaTone`.
 */
function inferDeltaTone(delta: ReactNode): "success" | "danger" | "neutral" {
  if (typeof delta === "number") {
    return delta < 0 ? "danger" : delta === 0 ? "neutral" : "success"
  }
  if (typeof delta !== "string") return "success"
  const text = delta.trim()
  if (/^[-−–]/.test(text)) return "danger"
  return /\d/.test(text) && !/[1-9]/.test(text) ? "neutral" : "success"
}

/** KPI card: a label, one big figure (number) and how much it changed (the delta), with an optional sparkline, on the shared material recipe. */
export function KpiCard({
  label,
  value,
  delta,
  deltaTone,
  trend,
  trendTone,
  icon,
  variant,
  deltaArrow = true,
  material = "solid",
  className,
}: KpiCardProps) {
  const inset = variant === "inset"
  const given =
    deltaTone === "positive"
      ? "success"
      : deltaTone === "negative"
        ? "danger"
        : deltaTone
  const tone = given ?? inferDeltaTone(delta)
  return (
    <section
      {...(typeof label === "string" ? { "aria-label": label } : {})}
      data-slot="kpi-card"
      data-material={material}
      {...(variant ? { "data-variant": variant } : {})}
      // ui-v4 `.ui-v4-kpi-card` sits on bg-panel; the translucent materials keep their recipe fill.
      className={cn(
        inset
          ? "rounded-control bg-surface-2 flex flex-col gap-1 p-4"
          : [
              materialClass(material),
              TILE,
              material === "solid" && "bg-[var(--sf-kpi-bg,var(--sf-panel))]",
            ],
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span data-slot="kpi-label" className={LABEL}>
          {label}
        </span>
        {icon ? (
          <span
            aria-hidden
            className="rounded-control bg-accent-soft text-accent-text inline-flex size-8 items-center justify-center [&>svg]:size-4"
          >
            {icon}
          </span>
        ) : null}
      </div>
      <div className="flex items-end justify-between gap-3">
        <div className="flex flex-col gap-[var(--sf-kpi-value-gap,calc(var(--spacing)*1))]">
          <span data-slot="kpi-value" className={VALUE}>
            {value}
          </span>
          {delta !== undefined &&
          delta !== null &&
          delta !== false &&
          delta !== "" ? (
            <span
              data-slot="kpi-delta"
              data-tone={tone}
              className={cn(
                DELTA,
                tone === "success" && "text-success-text",
                tone === "danger" && "text-danger-text",
                tone === "neutral" &&
                  "text-[color:var(--sf-kpi-delta-color,var(--sf-fg-muted))]"
              )}
            >
              {!deltaArrow ? null : tone === "danger" ? (
                <ArrowDownRight aria-hidden className="size-3.5" />
              ) : tone === "success" ? (
                <ArrowUpRight aria-hidden className="size-3.5" />
              ) : null}
              {delta}
            </span>
          ) : null}
        </div>
        {trend && trend.length > 1 ? (
          <div className="w-24 shrink-0">
            <Sparkline
              data={trend}
              tone={trendTone ?? (tone === "danger" ? "danger" : "accent")}
              height={36}
            />
          </div>
        ) : null}
      </div>
    </section>
  )
}

export interface MetricCardProps extends Omit<
  KpiCardProps,
  "trend" | "trendTone" | "material" | "variant"
> {
  /** `surface` (default) is the panel tile; `inset` the small flat tile. */
  variant?: "surface" | "inset"
}

/**
 * The HRMS MetricCard (label, value, optional delta line) as a thin wrapper over `KpiCard`, not a second card: the
 * delta is neutral unless a tone is given (`positive` / `negative`) and has no arrow.
 */
export function MetricCard({
  variant = "surface",
  deltaTone = "neutral",
  deltaArrow = false,
  ...props
}: MetricCardProps) {
  return (
    <KpiCard
      {...props}
      deltaTone={deltaTone}
      deltaArrow={deltaArrow}
      {...(variant === "inset" ? { variant: "inset" as const } : {})}
    />
  )
}
