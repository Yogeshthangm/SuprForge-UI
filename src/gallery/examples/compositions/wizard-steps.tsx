"use client"
import { useState } from "react"
import { WizardSteps } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

const STEPS = ["Details", "Role", "Documents", "Review"]

function Demo({ appearance }: { appearance?: "default" | "bar" }) {
  const [i, setI] = useState(1)
  return (
    <WizardSteps
      steps={STEPS}
      current={i}
      onPick={setI}
      {...(appearance ? { appearance } : {})}
    />
  )
}

export function Preview() {
  return <Demo />
}

export function Variants() {
  return (
    <Stack>
      <Row label="Default (pick a step)" col>
        <Demo />
      </Row>
      <Row label="Bar" col>
        <Demo appearance="bar" />
      </Row>
    </Stack>
  )
}
