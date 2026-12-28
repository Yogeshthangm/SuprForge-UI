"use client"
import { Calendar, Home, Users } from "lucide-react"
import { AppShell, PageHeader } from "@solonomous/solonomous-supr-ui"

import { Frame } from "../../demo"

const NAV = [
  { id: "home", label: "Dashboard", icon: <Home className="size-4" /> },
  { id: "people", label: "People", icon: <Users className="size-4" /> },
  {
    id: "leave",
    label: "Leave",
    icon: <Calendar className="size-4" />,
    badge: "3",
  },
]

function Shell({ collapsed, height }: { collapsed?: boolean; height: string }) {
  return (
    <Frame height={height}>
      <AppShell
        brand="SuprWorks"
        navigation={NAV}
        activeId="people"
        breadcrumbs={[{ label: "Home" }, { label: "People" }]}
        {...(collapsed ? { defaultCollapsed: true } : {})}
        className="h-full min-h-0 overflow-auto"
      >
        <PageHeader
          title="People"
          description="Demo data: 42 people across 6 departments."
        />
      </AppShell>
    </Frame>
  )
}

export function Preview() {
  return <Shell height="h-40" />
}

export function Variants() {
  return (
    <div className="flex flex-col gap-6">
      <div className="text-fg-muted text-xs font-medium tracking-wide uppercase">
        Expanded navigation
      </div>
      <Shell height="h-96" />
      <div className="text-fg-muted text-xs font-medium tracking-wide uppercase">
        Collapsed to icons
      </div>
      <Shell height="h-96" collapsed />
    </div>
  )
}
