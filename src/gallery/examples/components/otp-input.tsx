"use client"
import { useState } from "react"
import { OtpInput } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

function Demo({ length }: { length?: number }) {
  const [done, setDone] = useState("not complete")
  return (
    <div className="flex flex-col gap-2">
      <OtpInput
        {...(length ? { length } : {})}
        onComplete={(c) => setDone(`complete: ${c}`)}
      />
      <span className="text-fg-muted text-xs">{done}</span>
    </div>
  )
}

export function Preview() {
  return <OtpInput defaultValue="123" />
}

export function Variants() {
  return (
    <Stack>
      <Row label="Six digits (type or paste)">
        <Demo />
      </Row>
      <Row label="Four digits">
        <Demo length={4} />
      </Row>
      <Row label="Disabled">
        <OtpInput defaultValue="1234" length={4} disabled />
      </Row>
    </Stack>
  )
}
