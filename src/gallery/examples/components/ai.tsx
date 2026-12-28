"use client"
import { useState } from "react"
import {
  AgentRunCard,
  ApprovalBar,
  ChatMessage,
  PromptComposer,
  PromptContextChip,
  PromptFileChip,
  PromptStopButton,
  ToolResultCard,
} from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

export function Preview() {
  return (
    <div className="flex w-full flex-col gap-2">
      <ChatMessage role="user">How many people are on leave today?</ChatMessage>
      <ChatMessage role="assistant">
        Nine people are on leave today.
      </ChatMessage>
    </div>
  )
}

export function Variants() {
  const [chips, setChips] = useState([
    { id: "c1", label: "Leave report" },
    { id: "c2", label: "Engineering" },
  ])
  const [sent, setSent] = useState("nothing yet")
  return (
    <Stack>
      <Row label="Chat messages" col>
        <ChatMessage role="user">
          How many people are on leave today?
        </ChatMessage>
        <ChatMessage role="assistant">
          Nine people are on leave today.
        </ChatMessage>
        <ChatMessage role="assistant" streaming>
          Checking the roster
        </ChatMessage>
      </Row>
      <Row label="Tool results" col>
        <ToolResultCard tool="leave.list" status="done" summary="9 records">
          Rows are demo data.
        </ToolResultCard>
        <ToolResultCard tool="leave.list" status="running" summary="Reading" />
        <ToolResultCard
          tool="leave.list"
          status="error"
          summary="The demo server did not answer"
        />
      </Row>
      <Row label="Agent run" col>
        <AgentRunCard
          title="Prepare the leave report"
          steps={[
            { label: "Read requests", status: "done" },
            { label: "Group by department", status: "running" },
            { label: "Write the summary", status: "pending" },
          ]}
        />
      </Row>
      <Row label="Approval" col>
        <ApprovalBar
          title="Send the report"
          description="Email it to 12 managers."
          onApprove={() => {}}
          onReject={() => {}}
        />
      </Row>
      <Row label="Prompt composer (sent: shown below)" col>
        <PromptComposer
          placeholder="Ask about people or leave"
          contextChips={chips}
          onRemoveChip={(id) => setChips((c) => c.filter((x) => x.id !== id))}
          onSubmit={(t) => setSent(t)}
        />
        <span className="text-fg-muted text-sm">Last sent: {sent}</span>
      </Row>
      <Row label="Composer busy, with a stop button">
        <PromptComposer
          onSubmit={() => {}}
          busy
          onStop={() => {}}
          variant="single"
        />
      </Row>
      <Row label="Chips and stop button">
        <PromptContextChip>Leave report</PromptContextChip>
        <PromptFileChip
          name="roster.csv"
          removeLabel="Remove roster.csv"
          onRemove={() => {}}
        />
        <PromptStopButton>Stop</PromptStopButton>
      </Row>
    </Stack>
  )
}
