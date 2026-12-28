"use client"
import { Select } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

const OPTIONS = [
  { value: "eng", label: "Engineering" },
  { value: "people", label: "People" },
  { value: "design", label: "Design" },
]

export function Preview() {
  return <Select options={OPTIONS} defaultValue="eng" aria-label="Department" />
}

export function Variants() {
  return (
    <Stack>
      <Row label="Field with label">
        <Select label="Department" options={OPTIONS} defaultValue="eng" />
      </Row>
      <Row label="Placeholder, required and invalid">
        <Select
          label="Department"
          options={OPTIONS}
          placeholder="Choose one"
          required
        />
        <Select
          label="Department"
          options={OPTIONS}
          placeholder="Choose one"
          invalid
        />
      </Row>
      <Row label="Filter variant, sizes and disabled">
        <Select
          variant="filter"
          fit
          aria-label="Filter"
          options={OPTIONS}
          defaultValue="people"
        />
        <Select
          controlSize="sm"
          aria-label="Small"
          options={OPTIONS}
          defaultValue="eng"
        />
        <Select
          disabled
          aria-label="Disabled"
          options={OPTIONS}
          defaultValue="eng"
        />
      </Row>
    </Stack>
  )
}
