"use client"
import { Button, Panel } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

export function Preview() {
  return <Panel title="Team">Eight people.</Panel>
}

export function Variants() {
  return (
    <Stack>
      <Row label="Title and content" col>
        <Panel title="Team">Eight people across two departments.</Panel>
      </Row>
      <Row label="With eyebrow, soft title and an action" col>
        <Panel
          eyebrow="This week"
          title="Leave"
          titleSoft="requests"
          action={
            <Button size="sm" variant="outline">
              View all
            </Button>
          }
        >
          Three requests are waiting for a decision.
        </Panel>
      </Row>
    </Stack>
  )
}
