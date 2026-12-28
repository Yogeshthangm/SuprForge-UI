"use client"
import { AlertDialog, Button } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

export function Preview() {
  return (
    <AlertDialog
      trigger={<Button variant="outline">Open alert dialog</Button>}
      title="Delete record?"
      confirmLabel="Delete"
      tone="danger"
      onConfirm={() => {}}
    />
  )
}

export function Variants() {
  return (
    <Stack>
      <Row label="Danger">
        <AlertDialog
          trigger={<Button variant="danger">Delete employee</Button>}
          title="Delete Vikram Singh?"
          description="This cannot be undone."
          confirmLabel="Delete"
          tone="danger"
          onConfirm={() => {}}
        />
      </Row>
      <Row label="Accent">
        <AlertDialog
          trigger={<Button variant="outline">Publish</Button>}
          title="Publish the roster?"
          description="Everyone is notified."
          confirmLabel="Publish"
          cancelLabel="Not yet"
          tone="accent"
          onConfirm={() => {}}
        />
      </Row>
    </Stack>
  )
}
