"use client"
import { Dropdown } from "@solonomous/solonomous-supr-ui"
import { useState } from "react"

import { Row, Stack } from "../../demo"

const CITIES = ["Pune", "Mumbai", "Delhi", "Chennai", "Kolkata"].map(
  (city) => ({ value: city.toLowerCase(), label: city })
)

function City({ disabled = false }: { disabled?: boolean }) {
  const [city, setCity] = useState<string | null>("pune")
  return (
    <Dropdown
      label={disabled ? "City, not to be changed" : "City"}
      options={CITIES}
      value={city}
      onValueChange={setCity}
      disabled={disabled}
    />
  )
}

export function Preview() {
  return <City />
}

export function Variants() {
  return (
    <Stack>
      <Row label="One choice from a list" col>
        <City />
      </Row>
      <Row label="Disabled" col>
        <City disabled />
      </Row>
    </Stack>
  )
}
