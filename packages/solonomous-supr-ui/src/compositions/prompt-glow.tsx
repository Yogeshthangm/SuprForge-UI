// PromptGlow (SuprWorks R-S2): the animated AI glow behind the prompt surface. Wraps the surface in a `relative` box and
// paints two decorative layers before it (the surface is itself `relative`, so it sits above the glow and masks the
// ring to a thin border): a blurred outer layer and a 1.5 px ring, both on the theme gradient (`bg-glow`, sweeping
// with `animate-sf-glow`). Active only while the agent works or waits for approval; inactive layers are invisible and
// their animation is paused. Reduced motion leaves a static gradient.
import type { ReactNode } from "react"

import { cn } from "../lib/cn"

export type PromptRunState =
  | "idle"
  | "submitting"
  | "running"
  | "awaiting-approval"
  | "cancelling"
  | "succeeded"
  | "failed"

export const PROMPT_RUN_STATES: readonly PromptRunState[] = [
  "idle",
  "submitting",
  "running",
  "awaiting-approval",
  "cancelling",
  "succeeded",
  "failed",
]

/** The glow is on while the agent works or waits for the user's approval. */
export function isGlowActive(state: PromptRunState): boolean {
  return state === "running" || state === "awaiting-approval"
}

export interface PromptGlowProps {
  state: PromptRunState
  children?: ReactNode
  className?: string
}

const LAYER =
  "bg-glow animate-sf-glow pointer-events-none absolute transition-opacity duration-500 motion-reduce:animate-none"

export function PromptGlow({ state, children, className }: PromptGlowProps) {
  const active = isGlowActive(state)
  const paused = active ? "" : "[animation-play-state:paused]"
  return (
    <div data-slot="prompt-glow-root" className={cn("relative", className)}>
      <div
        aria-hidden="true"
        data-slot="prompt-glow"
        data-state={state}
        data-active={active ? "true" : "false"}
        className={cn(
          LAYER,
          "-inset-[6px] rounded-[calc(var(--sf-radius-surface)+6px)] blur-xl",
          active ? "opacity-70" : "opacity-0",
          paused
        )}
      />
      <div
        aria-hidden="true"
        data-slot="prompt-glow-ring"
        data-state={state}
        data-active={active ? "true" : "false"}
        className={cn(
          LAYER,
          "-inset-[1.5px] rounded-[calc(var(--sf-radius-surface)+1.5px)]",
          active ? "opacity-100" : "opacity-0",
          paused
        )}
      />
      {children}
    </div>
  )
}
