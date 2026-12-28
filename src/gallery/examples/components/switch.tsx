"use client"
import { Switch } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

export function Preview() {
  return <Switch label="Email alerts" defaultChecked />
}

export function Variants() {
  return (
    <Stack>
      <Row label="States" col>
        <Switch label="Off" />
        <Switch label="On" defaultChecked />
        <Switch label="Disabled off" disabled />
        <Switch label="Disabled on" disabled defaultChecked />
      </Row>
    </Stack>
  )
}
