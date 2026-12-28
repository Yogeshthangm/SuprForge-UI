"use client"
import { RadioGroup } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

const OPTIONS = [
  { value: "casual", label: "Casual", description: "12 days a year" },
  { value: "sick", label: "Sick", description: "8 days a year" },
  { value: "comp", label: "Comp-off", disabled: true },
]

export function Preview() {
  return (
    <RadioGroup
      label="Leave type"
      options={OPTIONS.slice(0, 2)}
      defaultValue="casual"
    />
  )
}

export function Variants() {
  return (
    <Stack>
      <Row label="Vertical with descriptions" col>
        <RadioGroup
          label="Leave type"
          options={OPTIONS}
          defaultValue="casual"
        />
      </Row>
      <Row label="Horizontal" col>
        <RadioGroup
          label="Leave type"
          orientation="horizontal"
          options={OPTIONS}
          defaultValue="sick"
        />
      </Row>
      <Row label="Segmented" col>
        <RadioGroup
          label="Leave type"
          appearance="segmented"
          options={OPTIONS.slice(0, 2)}
          defaultValue="casual"
        />
      </Row>
    </Stack>
  )
}
