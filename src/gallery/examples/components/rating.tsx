"use client"
import { Rating } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

export function Preview() {
  return <Rating label="Rating" defaultValue={4} />
}

export function Variants() {
  return (
    <Stack>
      <Row label="Interactive (click or use arrow keys)">
        <Rating label="Performance" defaultValue={3} />
      </Row>
      <Row label="Read only">
        <Rating label="Average" value={4} readOnly />
      </Row>
      <Row label="Ten steps">
        <Rating label="Score" max={10} defaultValue={7} />
      </Row>
    </Stack>
  )
}
