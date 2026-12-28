"use client"
import { Button, ConfirmDialog } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

const DETAILS = [
  { label: "Person", value: "Kavya Iyer" },
  { label: "Dates", value: "8 to 10 December 2026" },
]

export function Preview() {
  return (
    <ConfirmDialog
      trigger={<Button variant="outline">Open confirm</Button>}
      title="Approve leave?"
      confirmLabel="Approve"
      tone="accent"
      onConfirm={() => {}}
    />
  )
}

export function Variants() {
  return (
    <Stack>
      <Row label="Accent tone, with details">
        <ConfirmDialog
          trigger={<Button variant="outline">Approve leave</Button>}
          title="Approve leave?"
          description="Kavya Iyer will be told by email."
          details={DETAILS}
          confirmLabel="Approve"
          tone="accent"
          onConfirm={() => {}}
        />
      </Row>
      <Row label="Danger tone">
        <ConfirmDialog
          trigger={<Button variant="outline">Delete record</Button>}
          title="Delete this record?"
          description="This cannot be undone."
          confirmLabel="Delete"
          tone="danger"
          onConfirm={() => {}}
        />
      </Row>
    </Stack>
  )
}
