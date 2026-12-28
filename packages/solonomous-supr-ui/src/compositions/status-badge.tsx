import type { ReactNode } from "react"

import { Badge, type BadgeTone } from "../components/badge"

/**
 * StatusBadge: a status pill = pack `Badge` (soft) with a tone and a label.
 *
 * Old API (HRMS): `tone`, `label`, `size` (`sm` | `md`), `className`; the old `sm` (24 px) is the pack `md` and the old
 * `md` (28 px) is the pack `lg` (`--sf-badge-h-lg`). The old component kept no status-to-tone table; `status` is the
 * additive way to get one: a case-insensitive map of the HRMS status words, `neutral` for anything else. An explicit
 * `tone` and `label` always win. `BadgeTone` is the pack's own type, so every old tone (`success`, `danger`,
 * `warning`, `neutral`) is accepted; so are the Badge tones `inverse` (a pill on a dark surface) and `muted`.
 *
 * Playzport colour words map to a tone at the call site: muted -> `neutral`, green -> `success`, warn -> `warning`
 * (the `status` table maps words, never colours).
 */
export type { BadgeTone }

export interface StatusBadgeProps {
  tone?: BadgeTone
  /** An HRMS status word (`active`, `Approved`, `on_leave`); mapped to a tone, and the label when none is given. */
  status?: string
  label?: ReactNode
  size?: "sm" | "md"
  className?: string
}

const STATUS_TONES: Record<string, BadgeTone> = {
  active: "success",
  approved: "success",
  present: "success",
  paid: "success",
  completed: "success",
  complete: "success",
  confirmed: "success",
  on_track: "success",
  pending: "warning",
  on_leave: "warning",
  leave: "warning",
  half_day: "warning",
  draft: "warning",
  in_progress: "warning",
  incomplete: "warning",
  rejected: "danger",
  absent: "danger",
  overdue: "danger",
  failed: "danger",
  at_risk: "danger",
  cancelled: "danger",
  terminated: "danger",
  inactive: "neutral",
  archived: "neutral",
  holiday: "neutral",
  weekly_off: "neutral",
}

/** The tone for an HRMS status word (`neutral` when unknown). */
export function statusTone(status: string): BadgeTone {
  return (
    STATUS_TONES[
      status
        .trim()
        .toLowerCase()
        .replace(/[\s-]+/g, "_")
    ] ?? "neutral"
  )
}

export function StatusBadge({
  tone,
  status,
  label,
  size = "sm",
  className,
}: StatusBadgeProps) {
  const resolved =
    tone ?? (status !== undefined ? statusTone(status) : "neutral")
  return (
    <Badge
      data-slot="status-badge"
      tone={resolved}
      size={size === "md" ? "lg" : "md"}
      className={className}
    >
      {label ?? status}
    </Badge>
  )
}
