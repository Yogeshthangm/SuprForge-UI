"use client"
import { CopyField } from "@solonomous/solonomous-supr-ui"

export function Preview() {
  return (
    <CopyField
      label="Server address"
      value="https://example.com/mcp"
      hint="Paste it into your agent."
    />
  )
}
