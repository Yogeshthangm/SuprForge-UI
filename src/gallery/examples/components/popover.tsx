"use client"
import { Button, Popover } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

export function Preview() {
  return (
    <Popover
      trigger={<Button variant="outline">Open popover</Button>}
      label="Details"
    >
      <p className="text-sm">Ananya Rao, HR Manager.</p>
    </Popover>
  )
}

export function Variants() {
  return (
    <Stack>
      <Row label="Sides">
        {(["top", "bottom", "left", "right"] as const).map((s) => (
          <Popover
            key={s}
            side={s}
            label={`Popover ${s}`}
            trigger={<Button variant="outline">{s}</Button>}
          >
            <p className="text-sm">Opens to the {s}.</p>
          </Popover>
        ))}
      </Row>
      <Row label="No padding, set width">
        <Popover
          padding="none"
          width="16rem"
          label="Wide popover"
          trigger={<Button variant="outline">Wide</Button>}
        >
          <div className="bg-accent-soft p-4 text-sm">
            Full-bleed content, 16rem wide.
          </div>
        </Popover>
      </Row>
    </Stack>
  )
}
