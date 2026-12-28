"use client"
import { TimePicker } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

export function Preview() {
  return <TimePicker aria-label="Start time" defaultValue="09:30" />
}

export function Variants() {
  return (
    <Stack>
      <Row label="Default step">
        <TimePicker label="Start time" defaultValue="09:30" />
      </Row>
      <Row label="Working hours, 15 minute step">
        <TimePicker
          label="Check-in"
          min="09:00"
          max="18:00"
          step={15}
          defaultValue="09:15"
        />
      </Row>
      <Row label="Disabled">
        <TimePicker aria-label="Locked" defaultValue="10:00" disabled />
      </Row>
    </Stack>
  )
}
