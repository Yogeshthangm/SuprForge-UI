"use client"
import { useState } from "react"
import {
  DatePicker,
  DateRangePicker,
  type CalendarRange,
} from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

function One() {
  const [v, setV] = useState("2026-12-10")
  return <DatePicker aria-label="Start date" value={v} onValueChange={setV} />
}
function Range() {
  const [v, setV] = useState<CalendarRange>({
    from: "2026-12-08",
    to: "2026-12-12",
  })
  return (
    <DateRangePicker aria-label="Leave dates" value={v} onValueChange={setV} />
  )
}

export function Preview() {
  return <One />
}

export function Variants() {
  return (
    <Stack>
      <Row label="Date">
        <div className="w-64">
          <One />
        </div>
      </Row>
      <Row label="Date range">
        <div className="w-80">
          <Range />
        </div>
      </Row>
    </Stack>
  )
}
