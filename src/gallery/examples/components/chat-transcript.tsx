"use client"
import { ChatMessage } from "@solonomous/solonomous-supr-ui"
import { ChatTranscript } from "@solonomous/solonomous-supr-ui/components/chat-transcript"

import { Row, Stack } from "../../demo"

const MSGS = Array.from({ length: 60 }, (_, i) => ({
  id: `m${i}`,
  role: (i % 2 === 0 ? "user" : "assistant") as "user" | "assistant",
  text:
    i % 2 === 0
      ? `Question ${i / 2 + 1}: who is on leave?`
      : `Answer ${(i + 1) / 2}: nine people, all in demo data.`,
}))

export function Preview() {
  return (
    <ChatTranscript aria-label="Chat">
      <ChatMessage role="user">Who is on leave?</ChatMessage>
      <ChatMessage role="assistant">Nine people.</ChatMessage>
    </ChatTranscript>
  )
}

export function Variants() {
  return (
    <Stack>
      <Row label="Static transcript" col>
        <ChatTranscript aria-label="Short chat">
          <ChatMessage role="user">Who is on leave?</ChatMessage>
          <ChatMessage role="assistant">Nine people.</ChatMessage>
        </ChatTranscript>
      </Row>
      <Row
        label="Windowed transcript of 60 messages (only the visible ones are drawn)"
        col
      >
        <div className="h-72 w-full">
          <ChatTranscript
            aria-label="Long chat"
            messages={MSGS}
            getMessageKey={(m) => m.id}
            getMessageInfo={(m) => ({ role: m.role })}
            renderMessage={(m) => (
              <ChatMessage role={m.role}>{m.text}</ChatMessage>
            )}
          />
        </div>
      </Row>
    </Stack>
  )
}
