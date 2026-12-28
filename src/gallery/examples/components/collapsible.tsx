"use client"
import { Collapsible } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

export function Preview() {
  return (
    <Collapsible title="Engineering" count={12} defaultOpen>
      Rohan Mehta, Kavya Iyer and others.
    </Collapsible>
  )
}

export function Variants() {
  return (
    <Stack>
      <Row label="Open" col>
        <Collapsible title="Engineering" count={12} defaultOpen>
          Rohan Mehta, Kavya Iyer and others.
        </Collapsible>
      </Row>
      <Row label="Closed" col>
        <Collapsible title="Design" count={5}>
          Priya Nair and others.
        </Collapsible>
      </Row>
    </Stack>
  )
}
