"use client"
import { Kbd } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

export function Preview() {
  return (
    <span className="flex items-center gap-1 text-sm">
      <Kbd>Ctrl</Kbd>+<Kbd>K</Kbd>
    </span>
  )
}

export function Variants() {
  return (
    <Stack>
      <Row label="Single keys">
        <Kbd>Esc</Kbd>
        <Kbd>Enter</Kbd>
        <Kbd>?</Kbd>
      </Row>
      <Row label="In a sentence">
        <p className="text-sm">
          Press <Kbd>Ctrl</Kbd> + <Kbd>K</Kbd> to open the command palette.
        </p>
      </Row>
    </Stack>
  )
}
