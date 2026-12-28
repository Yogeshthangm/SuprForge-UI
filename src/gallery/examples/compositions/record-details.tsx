"use client"
import { RecordDetails } from "@solonomous/solonomous-supr-ui"

import { PEOPLE, Row, Stack } from "../../demo"

const P = PEOPLE[1]
const ITEMS = [
  { key: "name", label: "Name", value: P.name },
  { key: "role", label: "Role", value: P.role },
  { key: "email", label: "Email", value: P.email },
  { key: "joined", label: "Joined", value: "14 June 2024" },
]

export function Preview() {
  return <RecordDetails items={ITEMS.slice(0, 3)} />
}

export function Variants() {
  return (
    <Stack>
      <Row label="Definition list" col>
        <RecordDetails items={ITEMS} />
      </Row>
      <Row label="As plain blocks" col>
        <RecordDetails as="div" items={ITEMS} />
      </Row>
    </Stack>
  )
}
