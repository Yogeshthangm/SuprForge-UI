"use client"
import { Meter } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

export function Preview() {
  return <Meter label="Leave used" value={8} max={12} />
}

export function Variants() {
  return (
    <Stack>
      {(["accent", "success", "warning", "danger"] as const).map((t) => (
        <Row key={t} label={`Tone ${t}`} col>
          <Meter
            label="Leave used"
            value={t === "danger" ? 11 : 6}
            max={12}
            tone={t}
          />
        </Row>
      ))}
      <Row label="Custom value label" col>
        <Meter
          label="Storage"
          value={42}
          max={100}
          valueLabel={(v, m) => `${v} of ${m} GB`}
        />
      </Row>
    </Stack>
  )
}
