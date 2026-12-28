"use client"
import { Spinner } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

export function Preview() {
  return <Spinner label="Loading" />
}

export function Variants() {
  return (
    <Stack>
      <Row label="Sizes">
        {(["sm", "md", "lg"] as const).map((s) => (
          <Spinner key={s} size={s} label={`Loading ${s}`} />
        ))}
      </Row>
    </Stack>
  )
}
