"use client"
import { Progress } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

export function Preview() {
  return <Progress value={60} label="Profile complete" />
}

export function Variants() {
  return (
    <Stack>
      <Row label="Values" col>
        <Progress value={0} label="Not started" />
        <Progress value={60} label="Profile complete" />
        <Progress value={100} label="Done" />
      </Row>
      <Row label="Indeterminate (value null)" col>
        <Progress value={null} label="Loading" />
      </Row>
    </Stack>
  )
}
