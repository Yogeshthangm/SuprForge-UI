"use client"
import { useState } from "react"
import { AccountSwitcher } from "@solonomous/solonomous-supr-ui"

import { PEOPLE, Row, Stack } from "../../demo"

const ACCOUNTS = PEOPLE.slice(0, 3).map((p) => ({
  id: p.id,
  name: p.name,
  role: p.role,
}))

function Demo({ align }: { align?: "start" | "center" | "end" }) {
  const [id, setId] = useState("p1")
  return (
    <AccountSwitcher
      accounts={ACCOUNTS}
      currentId={id}
      onSwitch={setId}
      actions={[{ id: "out", label: "Sign out" }]}
      {...(align ? { align } : {})}
      aria-label="Switch account"
    />
  )
}

export function Preview() {
  return <Demo />
}

export function Variants() {
  return (
    <Stack>
      <Row label="Default (opens a menu of accounts and actions)">
        <Demo />
      </Row>
      <Row label="Menu aligned to the end">
        <Demo align="end" />
      </Row>
    </Stack>
  )
}
