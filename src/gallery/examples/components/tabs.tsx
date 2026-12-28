"use client"
import { Tabs } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

const ITEMS = [
  { value: "profile", label: "Profile", content: "Ananya Rao, HR Manager." },
  { value: "leave", label: "Leave", content: "12 days left.", badge: "3" },
  { value: "docs", label: "Documents", content: "Offer letter, ID proof." },
]

export function Preview() {
  return <Tabs items={ITEMS} defaultValue="profile" />
}

export function Variants() {
  return (
    <Stack>
      {(["line", "pill", "chip"] as const).map((v) => (
        <Row key={v} label={`Variant ${v}`} col>
          <Tabs items={ITEMS} defaultValue="profile" variant={v} />
        </Row>
      ))}
      <Row label="Small, full width" col>
        <Tabs items={ITEMS} defaultValue="leave" size="sm" fullWidth />
      </Row>
      <Row label="Dot badge" col>
        <Tabs
          items={[
            {
              value: "a",
              label: "Inbox",
              content: "New items.",
              badge: { dot: true, label: "New items" },
            },
            { value: "b", label: "Sent", content: "Sent items." },
          ]}
          defaultValue="a"
        />
      </Row>
    </Stack>
  )
}
