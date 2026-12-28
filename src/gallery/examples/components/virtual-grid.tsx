"use client"
import { VirtualGrid } from "@solonomous/solonomous-supr-ui"

import { PEOPLE, Row, Stack } from "../../demo"

type R = { id: number; name: string; role: string }
const ROWS: R[] = Array.from({ length: 5000 }, (_, i) => ({
  id: i + 1,
  name: PEOPLE[i % 5]!.name,
  role: PEOPLE[i % 5]!.role,
}))
const COLUMNS = [
  { key: "id", header: "No.", width: 80 },
  { key: "name", header: "Name", width: 200 },
  { key: "role", header: "Role", width: 200 },
]

export function Preview() {
  return (
    <VirtualGrid rows={ROWS} columns={COLUMNS} height={120} label="People" />
  )
}

export function Variants() {
  return (
    <Stack>
      <Row
        label="5,000 rows, only the visible ones are drawn (arrow keys move between cells)"
        col
      >
        <VirtualGrid
          rows={ROWS}
          columns={COLUMNS}
          height={320}
          rowHeight={40}
          label="Large people grid"
        />
      </Row>
    </Stack>
  )
}
