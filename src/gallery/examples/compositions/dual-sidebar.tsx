"use client"
import { useState } from "react"
import { Home, Users } from "lucide-react"
import {
  DualSidebar,
  SidebarPanel,
  SidebarPanelLink,
  SidebarPanelResizer,
  SidebarPanelTitle,
  SidebarRail,
  SidebarRailItem,
  SidebarUpgradeCard,
} from "@solonomous/solonomous-supr-ui"

import { Frame } from "../../demo"

function Demo({
  height,
  withUpgrade,
}: {
  height: string
  withUpgrade?: boolean
}) {
  const [width, setWidth] = useState(260)
  return (
    <Frame height={height}>
      <DualSidebar variant="sheet" label="Demo sidebar">
        <SidebarRail navLabel="Sections">
          <SidebarRailItem label="Home" active>
            <Home className="size-5" />
          </SidebarRailItem>
          <SidebarRailItem label="People">
            <Users className="size-5" />
          </SidebarRailItem>
        </SidebarRail>
        <SidebarPanel
          variant="sheet"
          width={width}
          resizer={
            <SidebarPanelResizer
              label="Resize panel"
              value={width}
              min={200}
              max={380}
              onValueChange={setWidth}
            />
          }
          footer={
            withUpgrade ? (
              <SidebarUpgradeCard
                title="Upgrade"
                description="Demo card"
                size="sm"
                action={{ label: "See plans", onClick: () => {} }}
              />
            ) : undefined
          }
        >
          <SidebarPanelTitle>Home</SidebarPanelTitle>
          <nav aria-label="Pages" className="flex flex-col gap-1">
            <SidebarPanelLink label="Overview" active />
            <SidebarPanelLink label="Reports" />
            <SidebarPanelLink label="Announcements" />
          </nav>
        </SidebarPanel>
      </DualSidebar>
    </Frame>
  )
}

export function Preview() {
  return <Demo height="h-40" />
}

export function Variants() {
  return (
    <div className="flex flex-col gap-6">
      <div className="text-fg-muted text-xs font-medium tracking-wide uppercase">
        Rail, panel and resize handle
      </div>
      <Demo height="h-96" />
      <div className="text-fg-muted text-xs font-medium tracking-wide uppercase">
        With an upgrade card in the footer
      </div>
      <Demo height="h-96" withUpgrade />
    </div>
  )
}
