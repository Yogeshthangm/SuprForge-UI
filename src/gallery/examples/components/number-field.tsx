"use client"
import { NumberField } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

export function Preview() {
  return <NumberField aria-label="Days" defaultValue={5} min={0} max={30} />
}

export function Variants() {
  return (
    <Stack>
      <Row label="Integer with min and max">
        <NumberField aria-label="Days" defaultValue={5} min={0} max={30} />
      </Row>
      <Row label="Currency (INR)">
        <NumberField
          aria-label="Salary"
          defaultValue={45000}
          format="currency"
          step={500}
          allowDecimals
        />
      </Row>
      <Row label="Percent">
        <NumberField
          aria-label="Bonus"
          defaultValue={0.1}
          format="percent"
          step={0.01}
          allowDecimals
        />
      </Row>
      <Row label="Disabled and read only">
        <NumberField aria-label="Disabled" defaultValue={3} disabled />
        <NumberField aria-label="Read only" defaultValue={3} readOnly />
      </Row>
    </Stack>
  )
}
