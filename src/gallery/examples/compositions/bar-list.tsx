"use client"
import { BarList } from "@solonomous/solonomous-supr-ui"
import { useState } from "react"

import { Row } from "../../demo"

const ROWS = [
  { key: "travel", label: "Travel", value: 1250, count: 3 },
  { key: "tools", label: "Tools", value: 800, count: 5, hint: "Licences" },
  { key: "food", label: "Food", value: 240, count: 9 },
]

export function Preview() {
  return (
    <BarList
      title="By category"
      rows={ROWS}
      empty="Nothing spent"
      format={(v) => v.toLocaleString("en-IN")}
    />
  )
}

export function Variants() {
  const [chosen, setChosen] = useState("travel")
  return (
    <Row label="Rows that can be chosen" col>
      <BarList
        title="Choose a category"
        rows={ROWS}
        empty="Nothing spent"
        selected={chosen}
        onSelect={setChosen}
      />
    </Row>
  )
}
