"use client"
import { Bell, Home, User } from "lucide-react"
import { useState } from "react"
import { BottomTabs } from "@solonomous/solonomous-supr-ui"

import { Frame, Row, Stack } from "../../demo"

const ITEMS = [
  { id: "home", label: "Home", icon: <Home className="size-5" /> },
  {
    id: "alerts",
    label: "Alerts",
    icon: <Bell className="size-5" />,
    badge: 4,
  },
  { id: "me", label: "Me", icon: <User className="size-5" /> },
]

function Demo({ initial }: { initial: string }) {
  const [id, setId] = useState(initial)
  return (
    <Frame height="h-24">
      <BottomTabs
        items={ITEMS}
        activeId={id}
        onSelect={setId}
        aria-label="Main tabs"
        className="absolute! md:block!"
      />
    </Frame>
  )
}

export function Preview() {
  return <Demo initial="home" />
}

export function Variants() {
  return (
    <Stack>
      <Row label="Home selected, with an unread badge on Alerts" col>
        <Demo initial="home" />
      </Row>
      <Row label="Alerts selected" col>
        <Demo initial="alerts" />
      </Row>
    </Stack>
  )
}
