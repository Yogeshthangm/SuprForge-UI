"use client"
import { Copy, MoreHorizontal, Trash2 } from "lucide-react"
import type { ComponentProps } from "react"
import { DropdownMenu, IconButton } from "@solonomous/solonomous-supr-ui"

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
    group: "Danger",
    items: [
      {
        label: "Delete",
        icon: <Trash2 className="size-4" />,
        danger: true,
        onSelect: () => {},
      },
    ],
  },
]

/** The menu's trigger: Base UI hands it its props and ref through `trigger`, so it passes them on (FP-3c, M-49/FP3-8). */
const Trigger = (
  props: Omit<ComponentProps<typeof IconButton>, "label" | "children">
) => (
  <IconButton {...props} label="More actions" variant="outline">
    <MoreHorizontal className="size-4" />
  </IconButton>
)

export function Preview() {
  return <DropdownMenu trigger={<Trigger />} items={ITEMS} />
}

export function Variants() {
  return (
    <Stack>
      <Row label="Aligned to the start, with a header">
        <DropdownMenu
          trigger={<Trigger />}
          items={ITEMS}
          header={
            <span className="text-fg-muted px-2 text-xs">
              ananya.rao@suprworks.demo
            </span>
          }
          align="start"
        />
      </Row>
      <Row label="Opens to the side">
        <DropdownMenu trigger={<Trigger />} items={ITEMS} side="right" />
      </Row>
    </Stack>
  )
}
