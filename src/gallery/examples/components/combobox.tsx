"use client"
import { useState } from "react"
import { Combobox } from "@solonomous/solonomous-supr-ui"

import { PEOPLE, Row, Stack } from "../../demo"

const OPTIONS = PEOPLE.map((p) => ({ value: p.id, label: p.name }))

function Single() {
  const [v, setV] = useState<string | null>("p1")
  return (
    <Combobox
      options={OPTIONS}
      value={v}
      onValueChange={setV}
      label="Person"
      placeholder="Pick a person"
    />
  )
}
function Multi() {
  const [v, setV] = useState<string[]>(["p2", "p3"])
  return (
    <Combobox
      multiple
      options={OPTIONS}
      value={v}
      onValueChange={setV}
      label="People"
      placeholder="Pick people"
    />
  )
}

export function Preview() {
  return <Single />
}

export function Variants() {
  return (
    <Stack>
      <Row label="Single (type to filter)">
        <div className="w-72">
          <Single />
        </div>
      </Row>
      <Row label="Multiple, with chips">
        <div className="w-96">
          <Multi />
        </div>
      </Row>
    </Stack>
  )
}
