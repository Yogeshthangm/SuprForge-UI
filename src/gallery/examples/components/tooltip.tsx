"use client"
import { Button, Tooltip } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

export function Preview() {
  return (
    <Tooltip content="Saves your changes">
      <Button variant="outline">Hover or focus me</Button>
    </Tooltip>
  )
}

export function Variants() {
  return (
    <Stack>
      <Row label="Sides (hover or focus the buttons)">
        {(["top", "bottom", "left", "right"] as const).map((s) => (
          <Tooltip key={s} content={`Tooltip on the ${s}`} side={s}>
            <Button variant="outline">{s}</Button>
          </Tooltip>
        ))}
      </Row>
    </Stack>
  )
}
