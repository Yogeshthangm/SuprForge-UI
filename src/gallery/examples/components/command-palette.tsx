"use client"
import { Home, Users } from "lucide-react"
import { useState } from "react"
import { Button, CommandPalette } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

function Demo({ backdrop }: { backdrop?: "dim" | "blur" }) {
  const [open, setOpen] = useState(false)
  const [ran, setRan] = useState("nothing yet")
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Open palette{backdrop ? ` (${backdrop})` : ""}
      </Button>
      <span className="text-fg-muted text-sm">Last command: {ran}</span>
      <CommandPalette
        open={open}
        onOpenChange={setOpen}
        title="Command palette"
        placeholder="Type a command"
        {...(backdrop ? { backdrop } : {})}
        commands={[
          {
            id: "home",
            label: "Go to dashboard",
            group: "Go",
            icon: <Home className="size-4" />,
            shortcut: "G D",
            onRun: () => setRan("dashboard"),
          },
          {
            id: "people",
            label: "Go to people",
            group: "Go",
            icon: <Users className="size-4" />,
            onRun: () => setRan("people"),
          },
          {
            id: "leave",
            label: "Request leave",
            description: "Start a new request",
            group: "Actions",
            onRun: () => setRan("request leave"),
          },
        ]}
      />
    </>
  )
}

export function Preview() {
  return <Demo />
}

export function Variants() {
  return (
    <Stack>
      <Row label="Dim backdrop">
        <Demo backdrop="dim" />
      </Row>
      <Row label="Blur backdrop">
        <Demo backdrop="blur" />
      </Row>
    </Stack>
  )
}
