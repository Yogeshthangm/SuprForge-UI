"use client"
import { Inbox } from "lucide-react"
import { Button, EmptyState } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

export function Preview() {
  return (
    <EmptyState title="No leave requests" icon={<Inbox className="size-6" />} />
  )
}

export function Variants() {
  return (
    <Stack>
      <Row label="Default, with icon, description and action" col>
        <EmptyState
          title="No leave requests"
          description="When someone asks for leave it will appear here."
          icon={<Inbox className="size-6" />}
          action={<Button size="sm">Request leave</Button>}
        />
      </Row>
      <Row label="Panel variant" col>
        <EmptyState
          variant="panel"
          title="No interns yet"
          description="Add the first intern to start the batch."
        />
      </Row>
      <Row label="Title only" col>
        <EmptyState title="Nothing here" />
      </Row>
    </Stack>
  )
}
