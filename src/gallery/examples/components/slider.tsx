"use client"
import { Slider } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

export function Preview() {
  return <Slider label="Volume" defaultValue={40} />
}

export function Variants() {
  return (
    <Stack>
      <Row label="Default" col>
        <Slider label="Volume" defaultValue={40} />
      </Row>
      <Row label="Min, max and step" col>
        <Slider
          label="Notice days"
          min={0}
          max={90}
          step={15}
          defaultValue={30}
        />
      </Row>
      <Row label="Disabled" col>
        <Slider label="Locked" defaultValue={70} disabled />
      </Row>
    </Stack>
  )
}
