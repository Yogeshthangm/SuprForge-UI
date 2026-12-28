"use client"
import { useState } from "react"
import {
  NotificationList,
  NotificationMenu,
  type NotificationItem,
} from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

const NOW = new Date("2026-12-06T10:00:00Z")
const ITEMS: NotificationItem[] = [
  {
    id: "n1",
    title: "Leave approved",
    body: "Your leave for 8 December is approved.",
    time: "2026-12-06T09:30:00Z",
    unread: true,
  },
  {
    id: "n2",
    title: "New intern joined",
    body: "Kavya Iyer joined batch 7.",
    time: "2026-12-05T10:00:00Z",
    unread: true,
  },
  { id: "n3", title: "Payslip ready", time: "2026-12-01T10:00:00Z" },
]

function Menu() {
  const [items, setItems] = useState(ITEMS)
  return (
    <NotificationMenu
      items={items}
      unreadCount={items.filter((i) => i.unread).length}
      now={NOW}
      align="start"
      onMarkRead={(id) =>
        setItems((l) =>
          l.map((i) => (i.id === id ? { ...i, unread: false } : i))
        )
      }
      onMarkAllRead={() =>
        setItems((l) => l.map((i) => ({ ...i, unread: false })))
      }
    />
  )
}

export function Preview() {
  return <Menu />
}

export function Variants() {
  return (
    <Stack>
      <Row label="Menu (opens from the bell)">
        <Menu />
      </Row>
      <Row label="The list on its own" col>
        <NotificationList
          items={ITEMS}
          now={NOW}
          onMarkRead={() => {}}
          onMarkAllRead={() => {}}
        />
      </Row>
      <Row label="Empty list" col>
        <NotificationList
          items={[]}
          emptyText="You are all caught up."
          now={NOW}
        />
      </Row>
    </Stack>
  )
}
