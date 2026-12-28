"use client"
import { Button, Drawer } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

export function Preview() {
  return (
    <Drawer
      trigger={<Button variant="outline">Open drawer</Button>}
      title="Filters"
      side="right"
    >
      Filters go here.
    </Drawer>
  )
}

export function Variants() {
  return (
    <Stack>
      <Row label="From each side">
        {(["left", "right", "bottom"] as const).map((s) => (
          <Drawer
            key={s}
            side={s}
            trigger={<Button variant="outline">From {s}</Button>}
            title={`Drawer from ${s}`}
            description="Demo data"
          >
            <p className="text-sm">Content of the drawer.</p>
          </Drawer>
        ))}
      </Row>
    </Stack>
  )
}
