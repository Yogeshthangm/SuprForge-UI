// Tone fills for blocks that are not a Badge (a timeline bar): a soft fill and an edge in
// the tone itself. The text keeps the page's colour: in the dark looks the soft fills are see-through, and a tone's own
// text colour on them falls under 4.5:1 on a lighter surface. Not in the barrels or CONTRACT.md.
import type { BadgeTone } from "./badge"

const NEUTRAL = "bg-surface-3 text-fg border-border-strong"

export const TONE_SURFACE: Record<BadgeTone, string> = {
  neutral: NEUTRAL,
  // A block over a page has no photo behind it, so the two photo tones of the Badge read as neutral here.
  inverse: NEUTRAL,
  glass: NEUTRAL,
  muted: "bg-surface-2 text-fg-muted border-border",
  accent: "bg-accent-soft text-fg border-accent",
  success: "bg-success-soft text-fg border-success",
  warning: "bg-warning-soft text-fg border-warning",
  danger: "bg-danger-soft text-fg border-danger",
  info: "bg-info-soft text-fg border-info",
}

export const TONE_SOLID: Record<BadgeTone, string> = {
  neutral: "bg-fg-muted",
  inverse: "bg-fg-muted",
  glass: "bg-fg-muted",
  muted: "bg-border-strong",
  accent: "bg-accent",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
  info: "bg-info",
}
