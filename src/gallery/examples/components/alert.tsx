"use client"
import { Alert } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

const TONES = ["neutral", "info", "success", "warning", "danger"] as const

export function Preview() {
  return (
    <Alert tone="info" title="Heads up">
      Payroll closes on Friday.
    </Alert>
  )
}

export function Variants() {
  return (
    <Stack>
      <Row label="Tones" col>
        {TONES.map((t) => (
          <Alert key={t} tone={t} title={t[0]!.toUpperCase() + t.slice(1)}>
            Demo data: the message sits here.
          </Alert>
        ))}
      </Row>
      <Row label="Compact" col>
        <Alert tone="warning" size="compact">
          Two people have no manager set.
        </Alert>
      </Row>
    </Stack>
  )
}
