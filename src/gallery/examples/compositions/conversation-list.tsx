"use client"
import { Avatar, ConversationList } from "@solonomous/solonomous-supr-ui"

import { PEOPLE, Row, Stack } from "../../demo"

const NOW = new Date("2026-12-06T10:00:00Z")
const ITEMS = [
  {
    id: "c1",
    name: PEOPLE[0].name,
    avatar: <Avatar name={PEOPLE[0].name} size="md" decorative />,
    lastMessage: "Leave approved, enjoy the break.",
    time: "2026-12-06T09:30:00Z",
    unread: 2,
  },
  {
    id: "c2",
    name: PEOPLE[1].name,
    avatar: <Avatar name={PEOPLE[1].name} size="md" decorative />,
    lastMessage: "Standup moved to 11.",
    time: "2026-12-05T14:00:00Z",
  },
  {
    id: "c3",
    name: PEOPLE[2].name,
    avatar: <Avatar name={PEOPLE[2].name} size="md" decorative />,
    lastMessage: "New mock-ups are in the folder.",
    time: "2026-12-01T08:00:00Z",
  },
]

export function Preview() {
  return (
    <ConversationList
      aria-label="Conversations"
      items={ITEMS.slice(0, 2)}
      activeId="c1"
      now={NOW}
    />
  )
}

export function Variants() {
  return (
    <Stack>
      <Row label="With an active conversation and unread counts" col>
        <ConversationList
          aria-label="Conversations"
          items={ITEMS}
          activeId="c1"
          now={NOW}
        />
      </Row>
      <Row label="Empty" col>
        <ConversationList
          aria-label="No conversations"
          items={[]}
          emptyText="No conversations yet."
          now={NOW}
        />
      </Row>
    </Stack>
  )
}
