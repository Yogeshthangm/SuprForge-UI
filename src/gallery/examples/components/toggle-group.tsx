"use client"
import { ToggleGroup } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

const ITEMS = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
]

export function Preview() {
  return <ToggleGroup label="Range" items={ITEMS} defaultValue="week" />
}

export function Variants() {
  return (
    <Stack>
      <Row label="Single">
        <ToggleGroup label="Range" items={ITEMS} defaultValue="week" />
      </Row>
      <Row label="Multiple">
        <ToggleGroup
          multiple
          label="Days"
          items={ITEMS}
          defaultValue={["day", "month"]}
        />
      </Row>
      <Row label="Small and chips">
        <ToggleGroup
          label="Range small"
          size="sm"
          items={ITEMS}
          defaultValue="day"
        />
        <ToggleGroup
          label="Range chips"
          appearance="chips"
          items={ITEMS}
          defaultValue="month"
        />
      </Row>
      <Row label="Disabled">
        <ToggleGroup label="Locked" items={ITEMS} defaultValue="day" disabled />
      </Row>
    </Stack>
  )
}
