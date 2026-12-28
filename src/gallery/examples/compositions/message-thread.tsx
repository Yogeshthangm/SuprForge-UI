"use client"
import { useState } from "react"
import {
  MessageThread,
  type ThreadMessage,
} from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

const MSGS: ThreadMessage[] = [
  {
    id: "m1",
    author: "them",
    authorName: "Rohan Mehta",
    body: "Can you check the leave balance for Kavya?",
    time: "2026-12-06T09:00:00Z",
  },
  {
    id: "m2",
    author: "me",
    body: "She has 6 days left.",
    time: "2026-12-06T09:02:00Z",
  },
  {
    id: "m3",
    author: "system",
    body: "Leave request approved",
    time: "2026-12-06T09:10:00Z",
  },
]

function Live() {
  const [msgs, setMsgs] = useState(MSGS)
  return (
    <MessageThread
      aria-label="Conversation with Rohan"
      messages={msgs}
      timeZone="UTC"
      onSend={(text) =>
        setMsgs((m) => [
          ...m,
          {
            id: `n${m.length}`,
            author: "me",
            body: text,
            time: "2026-12-06T09:30:00Z",
          },
        ])
      }
    />
  )
}

export function Preview() {
  return (
    <MessageThread
      aria-label="Conversation"
      messages={MSGS.slice(0, 2)}
      timeZone="UTC"
      composerDisabled
      disabledReason="Preview only"
    />
  )
}

export function Variants() {
  return (
    <Stack>
      <Row label="Live: type a message and send" col>
        <Live />
      </Row>
      <Row label="Composer disabled with a reason" col>
        <MessageThread
          aria-label="Closed conversation"
          messages={MSGS}
          timeZone="UTC"
          composerDisabled
          disabledReason="This conversation is closed."
        />
      </Row>
    </Stack>
  )
}
