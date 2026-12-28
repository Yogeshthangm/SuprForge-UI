"use client"
import { KpiRow } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

const ITEMS = [
  {
    label: "Headcount",
    value: "128",
    delta: "+4",
    deltaTone: "success" as const,
    trend: [110, 114, 118, 121, 124, 128],
  },
  {
    label: "On leave today",
    value: "9",
    delta: "-2",
    deltaTone: "neutral" as const,
  },
  {
    label: "Open roles",
    value: "6",
    delta: "+1",
    deltaTone: "danger" as const,
  },
]

export function Preview() {
  return <KpiRow aria-label="Key figures" items={ITEMS.slice(0, 2)} />
}

export function Variants() {
  return (
    <Stack>
      <Row label="Three figures, one with a trend" col>
        <KpiRow aria-label="Key figures" items={ITEMS} />
      </Row>
    </Stack>
  )
}
