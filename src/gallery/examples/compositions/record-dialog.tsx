"use client"
import { useState } from "react"
import { Button, RecordDialog } from "@solonomous/solonomous-supr-ui"

import { PEOPLE, Row, Stack } from "../../demo"

function Demo({ withActions }: { withActions?: boolean }) {
  const [open, setOpen] = useState(false)
  const p = PEOPLE[2]
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        {withActions ? "Open with actions" : "Open record"}
      </Button>
      <RecordDialog
        open={open}
        onOpenChange={setOpen}
        title={p.name}
        description={p.role}
        details={[
          { label: "Email", value: p.email },
          { label: "Department", value: "Design" },
        ]}
        actions={withActions ? <Button size="sm">Message</Button> : undefined}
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
      <Row label="Opens from a button">
        <Demo />
        <Demo withActions />
      </Row>
    </Stack>
  )
}
