"use client"
import { PhoneInput } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

export function Preview() {
  return <PhoneInput aria-label="Phone" defaultValue="9876543210" />
}

export function Variants() {
  return (
    <Stack>
      <Row label="Indian number (+91)">
        <PhoneInput aria-label="Phone" defaultValue="9876543210" />
      </Row>
      <Row label="Empty and sizes">
        <PhoneInput aria-label="Phone small" controlSize="sm" />
        <PhoneInput aria-label="Phone large" controlSize="lg" />
      </Row>
      <Row label="Disabled">
        <PhoneInput
          aria-label="Phone disabled"
          defaultValue="9876543210"
          disabled
        />
      </Row>
    </Stack>
  )
}
