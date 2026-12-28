"use client"
import { useState } from "react"
import {
  Timeline,
  type TimelineBar,
  type TimelineChange,
  type TimelineLink,
  type TimelineProps,
  type TimelineRow,
} from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

const ROWS: TimelineRow[] = [
  {
    id: "cut",
    label: "Cutting table",
    group: "Pune plant",
    offBands: [{ from: "2026-12-12", to: "2026-12-13", label: "Service" }],
  },
  { id: "sew", label: "Sewing line 1", group: "Pune plant" },
  { id: "pack", label: "Packing", group: "Surat plant" },
]
const BARS: TimelineBar[] = [
  { id: "1", rowId: "cut", start: "2026-12-05", end: "2026-12-08", title: "Shirts, 400", tone: "success", progress: 0.75 },
  { id: "2", rowId: "cut", start: "2026-12-08", end: "2026-12-11", title: "Kurtas, 250" },
  { id: "3", rowId: "sew", start: "2026-12-10", end: "2026-12-16", title: "Shirts, 400", tone: "info", progress: 0.1 },
  { id: "4", rowId: "sew", start: "2026-12-18", end: "2026-12-23", title: "Kurtas, 250", tone: "warning" },
  { id: "5", rowId: "pack", start: "2026-12-16", end: "2026-12-19", title: "Shirts, 400", disabled: true },
]
const LINKS = [
  { fromId: "1", toId: "3" },
  { fromId: "2", toId: "4" },
  { fromId: "3", toId: "5" },
]

function Plan({
  refuse = false,
  linking = false,
  ...props
}: Partial<TimelineProps> & { refuse?: boolean; linking?: boolean }) {
  const [bars, setBars] = useState(BARS)
  const [links, setLinks] = useState<TimelineLink[]>(LINKS)
  return (
    <Timeline
      rows={ROWS}
      bars={bars}
      links={links}
      from="2026-12-01"
      to="2027-01-10"
      today="2026-12-09"
      onBarChange={async (change: TimelineChange) => {
        if (refuse) {
          await new Promise((resolve) => setTimeout(resolve, 600))
          return false
        }
        setBars((all) =>
          all.map((bar) => (bar.id === change.id ? { ...bar, ...change } : bar))
        )
        return undefined
      }}
      {...(linking
        ? {
            onLinkAdd: (link) => setLinks((all) => [...all, link]),
            onLinkClick: (link) =>
              setLinks((all) => all.filter((l) => l !== link)),
          }
        : {})}
      {...props}
    />
  )
}

export function Preview() {
  return <Plan zoom="week" />
}

export function Variants() {
  return (
    <Stack>
      <Row label="By day: drag a bar or its ends, or use the arrow keys" col>
        <Plan aria-label="Plan by day" className="w-full" />
      </Row>
      <Row label="By week" col>
        <Plan zoom="week" aria-label="Plan by week" className="w-full" />
      </Row>
      <Row
        label="Arrows: drag from the dot at a bar's end to another bar, click an arrow to remove it"
        col
      >
        <Plan linking aria-label="Plan with arrows to draw" className="w-full" />
      </Row>
      <Row label="Wider days, for bars a day long" col>
        <Plan dayWidth={72} aria-label="Plan with wide days" className="w-full" />
      </Row>
      <Row label="A change the server refuses goes back" col>
        <Plan refuse aria-label="Plan, changes refused" className="w-full" />
      </Row>
      <Row label="Fixed" col>
        <Plan onBarChange={undefined} aria-label="Plan, fixed" className="w-full" />
      </Row>
    </Stack>
  )
}
