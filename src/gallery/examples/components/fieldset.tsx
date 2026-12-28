"use client"
import { Checkbox, Fieldset } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

export function Preview() {
  return (
    <Fieldset legend="Notify me by">
      <Checkbox label="Email" defaultChecked />
      <Checkbox label="SMS" />
    </Fieldset>
  )
}

export function Variants() {
  return (
    <Stack>
      <Row label="With a description" col>
        <Fieldset legend="Notify me by" description="Pick at least one.">
          <Checkbox label="Email" defaultChecked />
          <Checkbox label="SMS" />
        </Fieldset>
      </Row>
      <Row label="Disabled" col>
        <Fieldset legend="Locked group" disabled>
          <Checkbox label="Email" defaultChecked />
        </Fieldset>
      </Row>
    </Stack>
  )
}
