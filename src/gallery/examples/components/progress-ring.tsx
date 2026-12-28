"use client"
import { ProgressRing } from "@solonomous/solonomous-supr-ui"

import { Row } from "../../demo"

export function Preview() {
  return (
    <ProgressRing
      fraction={0.6}
      value="3 of 5"
      caption="steps"
      label="Setup: 3 of 5 steps done"
    />
  )
}

export function Variants() {
  return (
    <Row label="Empty, part, full, no share">
      {([0, 0.35, 1, null] as const).map((f) => (
        <ProgressRing
          key={String(f)}
          fraction={f}
          value={f === null ? "-" : `${Math.round(f * 100)}%`}
          caption="done"
          label={f === null ? "Not started" : `${Math.round(f * 100)}% done`}
        />
      ))}
    </Row>
  )
}
