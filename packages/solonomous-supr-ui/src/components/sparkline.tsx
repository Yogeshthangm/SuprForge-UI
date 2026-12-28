"use client"
import { useId } from "react"

import { cn } from "../lib/cn"

// The smallest chart module: tones and the Sparkline. `KpiCard` imports this file only, so a KPI tile does not pull
// the full chart module (`charts.tsx`: Area/Bar charts, legend, readout, data-table alternative).

/** Chart tones map to the theme's chart and status tokens. */
export type ChartTone =
  "accent" | "success" | "warning" | "danger" | "info" | 1 | 2 | 3 | 4 | 5 | 6

export function toneColor(tone: ChartTone | undefined, index = 0): string {
  if (tone === undefined) return `var(--sf-chart-${(index % 6) + 1})`
  if (typeof tone === "number") return `var(--sf-chart-${tone})`
  return `var(--sf-${tone})`
}

/**
 * The series colour for strokes, markers and outlines (WCAG 1.4.11, non-text contrast 3:1): the tone mixed 35% toward
 * the foreground colour, which darkens it on a light theme and lightens it on a dark one without changing its hue.
 * The raw tone (a light amber is 2:1 on white) stays for fills and soft gradients; a graphic that carries meaning
 * (a line, a marker, a bar's outline) uses this.
 */
export function toneInk(tone: ChartTone | undefined, index = 0): string {
  return `color-mix(in oklab, ${toneColor(tone, index)} 65%, var(--sf-fg))`
}

/** Sparkline: tiny SVG trend line with a soft fill. Decorative unless `label` is given. */
export function Sparkline({
  data,
  tone = "accent",
  height = 32,
  width = 120,
  label,
  className,
}: {
  data: number[]
  tone?: ChartTone
  height?: number
  width?: number
  label?: string
  className?: string
}) {
  const gid = useId()
  if (data.length < 2) return null
  const lo = Math.min(...data)
  const hi = Math.max(...data)
  const span = hi - lo || 1
  const step = width / (data.length - 1)
  const pts = data.map(
    (v, i) => [i * step, height - 2 - ((v - lo) / span) * (height - 4)] as const
  )
  const line = pts
    .map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`)
    .join(" ")
  // A labelled sparkline is a graphic that carries meaning (1.4.11): its stroke uses the contrast-safe ink.
  const color = label ? toneInk(tone) : toneColor(tone)
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width="100%"
      height={height}
      preserveAspectRatio="none"
      className={cn("block overflow-visible", className)}
      {...(label
        ? { role: "img", "aria-label": label }
        : { "aria-hidden": true })}
    >
      <defs>
        <linearGradient id={gid} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.28" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d={`${line} L${width},${height} L0,${height} Z`}
        fill={`url(#${gid})`}
      />
      <path
        d={line}
        fill="none"
        stroke={color}
        strokeWidth="1.75"
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}
