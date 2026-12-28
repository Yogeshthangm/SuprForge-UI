"use client"
import { Avatar } from "@solonomous/solonomous-supr-ui"

import { PEOPLE, Row, Stack } from "../../demo"

const SIZES = ["sm", "md", "lg", "xl", "2xl", "3xl"] as const

export function Preview() {
  return (
    <div className="flex gap-2">
      {PEOPLE.slice(0, 3).map((p) => (
        <Avatar key={p.id} name={p.name} size="lg" />
      ))}
    </div>
  )
}

export function Variants() {
  return (
    <Stack>
      <Row label="Sizes">
        {SIZES.map((s) => (
          <Avatar key={s} name="Ananya Rao" size={s} />
        ))}
      </Row>
      <Row label="Tones">
        <Avatar name="Rohan Mehta" size="xl" tone="accent" />
        <Avatar name="Rohan Mehta" size="xl" tone="neutral" />
        <Avatar name="Rohan Mehta" size="xl" tone="cta" />
      </Row>
      <Row label="Photo, grayscale and explicit initials">
        <Avatar name="Priya Nair" size="xl" src="/brand/mark.svg" />
        <Avatar
          name="Priya Nair"
          size="xl"
          src="/brand/mark.svg"
          grayscale
        />
        <Avatar name="Vikram Singh" size="xl" initials="VS" />
      </Row>
    </Stack>
  )
}
