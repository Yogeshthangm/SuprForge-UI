"use client"
import { Countdown } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

const NOW = () => new Date("2026-12-06T10:00:00Z").getTime()

export function Preview() {
  return <Countdown to="2026-12-08T12:30:00Z" now={NOW} />
}

export function Variants() {
  return (
    <Stack>
      <Row label="Short">
        <Countdown to="2026-12-08T12:30:00Z" now={NOW} format="short" />
      </Row>
      <Row label="Long">
        <Countdown to="2026-12-08T12:30:00Z" now={NOW} format="long" />
      </Row>
      <Row label="Already finished">
        <Countdown
          to="2026-12-01T00:00:00Z"
          now={NOW}
          completedLabel="Link expired"
        />
      </Row>
    </Stack>
  )
}
