"use client"
import { SecretLinkPanel } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

export function Preview() {
  return (
    <SecretLinkPanel
      title="Password link"
      url="https://suprworks.demo/reset?t=demo"
      expiresAt="2026-12-07T10:00:00Z"
      instruction="Send this link to Kavya."
    />
  )
}

export function Variants() {
  return (
    <Stack>
      <Row label="Shown once, with a notice" col>
        <SecretLinkPanel
          title="Password link for Kavya Iyer"
          url="https://suprworks.demo/reset-password?t=demo-token-0001"
          expiresAt="2026-12-07T10:00:00Z"
          instruction="Send this link to Kavya. It works once."
          notice="Demo data: this link does nothing."
        />
      </Row>
    </Stack>
  )
}
