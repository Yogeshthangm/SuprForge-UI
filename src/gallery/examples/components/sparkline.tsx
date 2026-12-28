"use client"
import { Sparkline } from "@solonomous/solonomous-supr-ui/components/sparkline"

import { Row, Stack } from "../../demo"

const DATA = [110, 114, 113, 118, 121, 120, 124, 128]

export function Preview() {
  return <Sparkline data={DATA} label="Headcount trend" />
}

export function Variants() {
  return (
    <Stack>
      <Row label="Tones">
        {(["accent", "success", "warning", "danger", "info", 3] as const).map(
          (t) => (
            <Sparkline
              key={String(t)}
              data={DATA}
              tone={t}
              label={`Trend ${t}`}
            />
          )
        )}
      </Row>
      <Row label="Sizes">
        <Sparkline data={DATA} width={60} height={20} label="Small" />
        <Sparkline data={DATA} width={240} height={64} label="Large" />
      </Row>
    </Stack>
  )
}
