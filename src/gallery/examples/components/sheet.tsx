"use client"
import { Button, Sheet } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

export function Preview() {
  return (
    <Sheet
      trigger={<Button variant="outline">Open sheet</Button>}
      title="Details"
      description="Demo data"
    >
      Content
    </Sheet>
  )
}

export function Variants() {
  return (
    <Stack>
      <Row label="From each side">
        {(["left", "right", "bottom"] as const).map((s) => (
          <Sheet
            key={s}
            side={s}
            trigger={<Button variant="outline">From {s}</Button>}
            title={`Sheet from ${s}`}
            description="Demo data"
          >
            <p className="text-sm">Ananya Rao, HR Manager.</p>
          </Sheet>
        ))}
      </Row>
      <Row label="Wide, no header">
        <Sheet
          width="40rem"
          hideHeader
          trigger={<Button variant="outline">Wide</Button>}
          title="Wide sheet"
        >
          <p className="p-4 text-sm">A sheet with its own header removed.</p>
        </Sheet>
      </Row>
    </Stack>
  )
}
