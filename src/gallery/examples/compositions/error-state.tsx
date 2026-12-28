"use client"
import { ErrorState } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

export function Preview() {
  return <ErrorState title="Could not load people" onRetry={() => {}} />
}

export function Variants() {
  return (
    <Stack>
      <Row label="With retry" col>
        <ErrorState
          title="Could not load people"
          description="The demo server did not answer."
          onRetry={() => {}}
        />
      </Row>
      <Row label="With reference and custom retry label" col>
        <ErrorState
          title="Something went wrong"
          reference="REF-4F21"
          retryLabel="Try again"
          onRetry={() => {}}
        />
      </Row>
      <Row label="Announced as a status" col>
        <ErrorState title="Sync is delayed" announce="status" />
      </Row>
    </Stack>
  )
}
