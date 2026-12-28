"use client"
import { Input, Textarea } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

export function Preview() {
  return <Input label="Full name" defaultValue="Ananya Rao" />
}

export function Variants() {
  return (
    <Stack>
      <Row label="Sizes">
        {(["xs", "sm", "md", "lg"] as const).map((s) => (
          <Input
            key={s}
            aria-label={`Size ${s}`}
            controlSize={s}
            defaultValue={s}
          />
        ))}
      </Row>
      <Row label="Label, hint and error">
        <Input
          label="Full name"
          hint="As on the ID card"
          defaultValue="Ananya Rao"
        />
        <Input
          label="Phone"
          error="Enter a 10 digit number"
          defaultValue="98765"
        />
      </Row>
      <Row label="States">
        <Input aria-label="Disabled" disabled defaultValue="Disabled" />
        <Input aria-label="Read only" readOnly defaultValue="Read only" />
        <Input aria-label="Prefilled" prefilled defaultValue="Prefilled" />
        <Input aria-label="Muted tone" tone="muted" defaultValue="Muted" />
      </Row>
      <Row label="Textarea" col>
        <Textarea
          label="Notes"
          hint="Shown to managers"
          defaultValue="Joined through the campus drive."
        />
      </Row>
    </Stack>
  )
}
