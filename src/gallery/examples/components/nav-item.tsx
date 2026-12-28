"use client"
import { Home, Users } from "lucide-react"
import { Badge, NavItem } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

export function Preview() {
  return (
    <nav aria-label="Demo" className="flex w-48 flex-col gap-1">
      <NavItem label="Dashboard" icon={<Home className="size-4" />} active />
      <NavItem label="People" icon={<Users className="size-4" />} />
    </nav>
  )
}

export function Variants() {
  return (
    <Stack>
      <Row label="Default, active and with a badge" col>
        <nav aria-label="Demo menu" className="flex w-56 flex-col gap-1">
          <NavItem
            label="Dashboard"
            icon={<Home className="size-4" />}
            active
          />
          <NavItem
            label="People"
            icon={<Users className="size-4" />}
            badge={<Badge tone="accent">3</Badge>}
          />
          <NavItem
            label="Collapsed"
            icon={<Users className="size-4" />}
            collapsed
          />
        </nav>
      </Row>
      <Row label="Sizes: row, pill and submenu" col>
        <nav aria-label="Demo sizes" className="flex w-56 flex-col gap-1">
          <NavItem label="Row" size="row" active />
          <NavItem label="Pill" size="pill" />
          <NavItem label="Submenu" size="submenu" />
        </nav>
      </Row>
    </Stack>
  )
}
