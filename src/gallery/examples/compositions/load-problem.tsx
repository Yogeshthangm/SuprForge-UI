"use client"
import { Button, LoadProblem } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

export function Preview() {
  return (
    <LoadProblem kind="error" message="Could not load" onRetry={() => {}} />
  )
}

export function Variants() {
  return (
    <Stack>
      <Row label="Error with retry" col>
        <LoadProblem
          kind="error"
          message="Could not load the employee"
          onRetry={() => {}}
        />
      </Row>
      <Row label="Not found" col>
        <LoadProblem
          kind="not-found"
          title="Employee not found"
          description="The link may be old."
          action={<Button size="sm">Back to people</Button>}
        />
      </Row>
    </Stack>
  )
}
