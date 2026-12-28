"use client"
import {
  Badge,
  type BadgeTone,
  type BadgeVariant,
} from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

const TONES: BadgeTone[] = [
  "neutral",
  "muted",
  "accent",
  "success",
  "warning",
  "danger",
  "info",
]
const VARIANTS: BadgeVariant[] = ["soft", "solid", "outline"]

export function Preview() {
  return (
    <div className="flex flex-wrap gap-2">
      <Badge tone="success">Approved</Badge>
      <Badge tone="warning">Pending</Badge>
      <Badge tone="danger">Rejected</Badge>
    </div>
  )
}

export function Variants() {
  return (
    <Stack>
      {VARIANTS.map((v) => (
        <Row key={v} label={`Variant ${v}`}>
          {TONES.map((t) => (
            <Badge key={t} tone={t} variant={v}>
              {t}
            </Badge>
          ))}
        </Row>
      ))}
      <Row label="CTA fill">
        <Badge variant="cta">New</Badge>
      </Row>
      <Row label="Sizes">
        <Badge size="md">md</Badge>
        <Badge size="lg">lg</Badge>
        <Badge size="caps">caps</Badge>
        <Badge size="count" tone="danger" variant="solid">
          4
        </Badge>
      </Row>
      <Row label="Inverse and glass tones">
        <div className="rounded-surface bg-fg p-3">
          <Badge tone="inverse">inverse</Badge>
        </div>
        <div className="rounded-surface bg-accent p-3">
          <Badge tone="glass">glass</Badge>
        </div>
      </Row>
    </Stack>
  )
}
