"use client"
import { useState } from "react"
import {
  Button,
  useConfirm,
  type ConfirmTone,
} from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

function Ask({ tone, label }: { tone: ConfirmTone; label: string }) {
  const confirm = useConfirm()
  const [answer, setAnswer] = useState<string>("not asked")
  return (
    <div className="flex items-center gap-3">
      <Button
        variant="outline"
        onClick={async () => {
          const ok = await confirm({
            title: `${label}?`,
            description: "Demo data. Nothing is changed.",
            tone,
            confirmLabel: "Yes",
          })
          setAnswer(ok ? "confirmed" : "cancelled")
        }}
      >
        {label}
      </Button>
      <span className="text-fg-muted text-sm">Answer: {answer}</span>
    </div>
  )
}

export function Preview() {
  return <Ask tone="primary" label="Ask to confirm" />
}

export function Variants() {
  return (
    <Stack>
      <Row
        label="useConfirm() returns a promise of the answer, one per tone"
        col
      >
        <Ask tone="primary" label="Primary" />
        <Ask tone="danger" label="Danger" />
        <Ask tone="warning" label="Warning" />
        <Ask tone="info" label="Info" />
      </Row>
    </Stack>
  )
}
