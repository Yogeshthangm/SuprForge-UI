"use client"
import { Copy, MoreHorizontal } from "lucide-react"
import type { ComponentProps } from "react"
import {
  DropdownMenu,
  IconButton,
  type MenuItem,
} from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

const ITEMS: MenuItem[] = [
  {
    label: "Copy email",
    icon: <Copy className="size-4" />,
    shortcut: "Ctrl C",
    onSelect: () => {},
  },
  {
    label: "Assign to",
    items: [{ label: "Rohan Mehta" }, { label: "Priya Nair" }],
  },
  { separator: true },
  {
    group: "Group",
    items: [{ label: "Archive" }, { label: "Delete", danger: true }],
  },
  { label: "Disabled", disabled: true },
]

/** The menu's trigger: Base UI hands it its props and ref through `trigger`, so it passes them on (FP-3c, M-49/FP3-8). */
const Trigger = (
  props: Omit<ComponentProps<typeof IconButton>, "label" | "children">
) => (
  <IconButton {...props} label="Open menu" variant="outline">
    <MoreHorizontal className="size-4" />
  </IconButton>
)

export function Preview() {
  return <DropdownMenu trigger={<Trigger />} items={ITEMS} />
}

export function Variants() {
  return (
    <Stack>
      <Row label="The shared item model: actions, a submenu, separators, a group, danger and disabled (shown through DropdownMenu)">
        <DropdownMenu trigger={<Trigger />} items={ITEMS} />
      </Row>
    </Stack>
  )
}
