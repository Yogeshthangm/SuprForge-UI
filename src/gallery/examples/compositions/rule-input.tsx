"use client"
import { useState } from "react"
import { RuleInput, RuleTextarea } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

function One({
  rule,
  label,
  start,
  variant,
}: {
  rule: "name" | "email" | "phone" | "amount"
  label: string
  start: string
  variant?: "text" | "date" | "time" | "search"
}) {
  const [v, setV] = useState(start)
  return (
    <RuleInput
      label={label}
      rule={rule}
      value={v}
      onValueChange={setV}
      {...(variant ? { variant } : {})}
    />
  )
}

export function Preview() {
  return <One rule="phone" label="Phone" start="98765 43210" />
}

export function Variants() {
  const [notes, setNotes] = useState("Joined through the campus drive.")
  return (
    <Stack>
      <Row label="Each rule shapes what can be typed">
        <One rule="name" label="Name" start="Ananya Rao" />
        <One rule="email" label="Email" start="ananya.rao@suprworks.demo" />
        <One rule="phone" label="Phone" start="98765 43210" />
        <One rule="amount" label="Amount" start="45000" />
      </Row>
      <Row label="Textarea">
        <RuleTextarea
          label="Notes"
          rule="notes"
          value={notes}
          onValueChange={setNotes}
        />
      </Row>
    </Stack>
  )
}
