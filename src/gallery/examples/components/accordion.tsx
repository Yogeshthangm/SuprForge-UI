"use client"
import { Accordion } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

const ITEMS = [
  {
    value: "a",
    title: "How is leave counted?",
    content:
      "Each leave type has a yearly balance. Weekends and holidays are skipped.",
  },
  {
    value: "b",
    title: "Who approves leave?",
    content: "Your reporting manager. HR can approve for anyone.",
  },
  {
    value: "c",
    title: "Can I cancel?",
    content: "Yes, until the first day of the leave.",
  },
]

export function Preview() {
  return <Accordion items={ITEMS.slice(0, 2)} defaultValue={["a"]} />
}

export function Variants() {
  return (
    <Stack>
      <Row label="Single (one open at a time)" col>
        <Accordion items={ITEMS} defaultValue={["a"]} />
      </Row>
      <Row label="Multiple" col>
        <Accordion items={ITEMS} multiple defaultValue={["a", "b"]} />
      </Row>
      <Row label="Unstyled" col>
        <Accordion items={ITEMS} variant="unstyled" />
      </Row>
    </Stack>
  )
}
