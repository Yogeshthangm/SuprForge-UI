"use client"
import { StatusBadge } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

const STATUSES = [
  "active",
  "pending",
  "approved",
  "rejected",
  "failed",
  "draft",
  "inactive",
]

export function Preview() {
  return (
    <div className="flex gap-2">
      <StatusBadge status="approved" />
      <StatusBadge status="pending" />
    </div>
  )
}

export function Variants() {
  return (
    <Stack>
      <Row label="The tone follows the status word">
        {STATUSES.map((s) => (
          <StatusBadge key={s} status={s} />
        ))}
      </Row>
      <Row label="Sizes">
        <StatusBadge status="approved" size="sm" />
        <StatusBadge status="approved" size="md" />
      </Row>
      <Row label="Explicit tone and label">
        <StatusBadge tone="info" label="On probation" />
        <StatusBadge tone="warning" label="Notice period" />
      </Row>
    </Stack>
  )
}
