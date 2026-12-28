"use client"
import {
  PROMPT_RUN_STATES,
  PromptGlow,
  isGlowActive,
} from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

const Box = ({ state }: { state: (typeof PROMPT_RUN_STATES)[number] }) => (
  <PromptGlow state={state}>
    <div className="rounded-card bg-surface text-fg px-4 py-3 text-sm">
      {state}
    </div>
  </PromptGlow>
)

export function Preview() {
  return <Box state="running" />
}

export function Variants() {
  return (
    <Stack>
      <Row
        label="Every run state (the glow shows while running and awaiting approval)"
        col
      >
        {PROMPT_RUN_STATES.map((s) => (
          <div key={s} className="flex items-center gap-3">
            <div className="w-64">
              <Box state={s} />
            </div>
            <span className="text-fg-muted text-xs">
              {isGlowActive(s) ? "glow on" : "glow off"}
            </span>
          </div>
        ))}
      </Row>
    </Stack>
  )
}
