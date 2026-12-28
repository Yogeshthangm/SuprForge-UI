"use client"
import { DecisionActions } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

const noop = () => {}

export function Preview() {
  return <DecisionActions onApprove={noop} onReject={noop} />
}

export function Variants() {
  return (
    <Stack>
      <Row label="Default">
        <DecisionActions onApprove={noop} onReject={noop} />
      </Row>
      <Row label="Rejecting needs a reason">
        <DecisionActions
          onApprove={noop}
          onReject={noop}
          requireReasonOnReject
        />
      </Row>
      <Row label="Custom labels">
        <DecisionActions
          onApprove={noop}
          onReject={noop}
          approveLabel="Grant leave"
          rejectLabel="Decline"
        />
      </Row>
      <Row label="Approve pending">
        <DecisionActions onApprove={noop} onReject={noop} pending="approve" />
      </Row>
      <Row label="Reject pending">
        <DecisionActions onApprove={noop} onReject={noop} pending="reject" />
      </Row>
    </Stack>
  )
}
