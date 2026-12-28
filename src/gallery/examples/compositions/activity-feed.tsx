"use client"
import { ActivityFeed } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

const NOW = new Date("2026-12-06T10:00:00Z")
const ITEMS = [
  {
    id: "a1",
    actor: "Ananya Rao",
    action: "approved leave for",
    target: "Kavya Iyer",
    time: "2026-12-06T09:40:00Z",
  },
  {
    id: "a2",
    actor: "Rohan Mehta",
    action: "added a milestone to",
    target: "Internship batch 7",
    time: "2026-12-06T07:10:00Z",
  },
  {
    id: "a3",
    actor: "Priya Nair",
    action: "updated the profile of",
    target: "Vikram Singh",
    time: "2026-12-04T10:00:00Z",
  },
]

export function Preview() {
  return (
    <ActivityFeed
      aria-label="Recent activity"
      items={ITEMS.slice(0, 2)}
      now={NOW}
    />
  )
}

export function Variants() {
  return (
    <Stack>
      <Row label="With items" col>
        <ActivityFeed aria-label="Recent activity" items={ITEMS} now={NOW} />
      </Row>
      <Row label="Empty" col>
        <ActivityFeed
          aria-label="No activity"
          items={[]}
          emptyText="Nothing has happened yet."
          now={NOW}
        />
      </Row>
    </Stack>
  )
}
