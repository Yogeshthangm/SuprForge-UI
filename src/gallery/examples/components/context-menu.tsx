"use client"
import { Copy, Trash2 } from "lucide-react"
import { ContextMenu } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

const ITEMS = [
  {
    label: "Copy email",
    icon: <Copy className="size-4" />,
    shortcut: "Ctrl C",
    onSelect: () => {},
  },
  { label: "Archive", onSelect: () => {} },
  { separator: true as const },
  {
    label: "Delete",
    icon: <Trash2 className="size-4" />,
    danger: true,
    onSelect: () => {},
  },
  { label: "Disabled", disabled: true },
]

const Target = () => (
  <div className="rounded-surface text-fg-muted flex h-24 w-64 items-center justify-center border border-dashed border-border text-sm">
    Right-click here
  </div>
)

export function Preview() {
  return (
    <ContextMenu items={ITEMS} label="Row actions">
      <Target />
    </ContextMenu>
  )
}

export function Variants() {
  return (
    <Stack>
      <Row label="Right-click (or press the menu key) on the box">
        <ContextMenu items={ITEMS} label="Row actions" focusable>
          <Target />
        </ContextMenu>
      </Row>
    </Stack>
  )
}
