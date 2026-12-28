"use client"
import { Checkbox } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

export function Preview() {
  return <Checkbox label="Send me a copy" defaultChecked />
}

export function Variants() {
  return (
    <Stack>
      <Row label="States" col>
        <Checkbox label="Unchecked" />
        <Checkbox label="Checked" defaultChecked />
        <Checkbox label="Indeterminate" indeterminate />
        <Checkbox label="Disabled" disabled />
        <Checkbox label="Disabled and checked" disabled defaultChecked />
        <Checkbox label="Required" required />
      </Row>
    </Stack>
  )
}
