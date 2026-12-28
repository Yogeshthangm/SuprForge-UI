"use client"
import { useState } from "react"
import { Calendar, type CalendarRange } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

const TODAY = "2026-12-06"

function Single() {
  const [v, setV] = useState("2026-12-10")
  return (
    <Calendar
      today={TODAY}
      value={v}
      onValueChange={setV}
      aria-label="Pick a date"
    />
  )
}
function Range() {
  const [r, setR] = useState<CalendarRange>({
    from: "2026-12-08",
    to: "2026-12-12",
  })
  return (
    <Calendar
      mode="range"
      today={TODAY}
      range={r}
      onRangeChange={setR}
      aria-label="Pick a range"
    />
  )
}

export function Preview() {
  return (
    <Calendar
      today={TODAY}
      defaultValue="2026-12-10"
      defaultMonth="2026-12"
      aria-label="Month"
    />
  )
}

export function Variants() {
  return (
    <Stack>
      <Row label="Single date">
        <Single />
      </Row>
      <Row label="Date range">
        <Range />
      </Row>
      <Row label="With a minimum date and weekends off">
        <Calendar
          today={TODAY}
          defaultMonth="2026-12"
          min="2026-12-07"
          isDateDisabled={(d) =>
            [0, 6].includes(new Date(`${d}T00:00:00`).getDay())
          }
          aria-label="Working days"
        />
      </Row>
    </Stack>
  )
}
