"use client"
import {
  ActivityFeed,
  Alert,
  AreaChart,
  Badge,
  BarList,
  KpiRow,
  PageHeader,
  Panel,
} from "@solonomous/solonomous-supr-ui"

import { ACTIVITY, NOW, PROJECTS } from "@/data/example-data"

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

export function HomePage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Welcome back, Ananya"
        description="What happened in your projects this week."
        status={<Badge variant="dashed">Example data</Badge>}
      />
      <KpiRow
        aria-label="Key figures"
        items={[
          { label: "Projects", value: "6", delta: "+1", deltaTone: "success", trend: [3, 4, 4, 5, 5, 6] },
          { label: "Open tickets", value: "50", delta: "-8", deltaTone: "success", trend: [64, 61, 58, 60, 54, 50] },
          { label: "Waiting for review", value: "2", delta: "0", deltaTone: "neutral" },
          { label: "Failed deployments", value: "1", delta: "+1", deltaTone: "danger" },
        ]}
      />
      <Alert tone="info" title="A new version is ready">
        Storefront waits on staging. Look at it, then put it live.
      </Alert>
      <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
        <Panel title="Tickets this week">
          <AreaChart
            label="Tickets this week"
            labels={DAYS}
            series={[
              { name: "Opened", data: [5, 8, 6, 9, 4, 2, 3], tone: "accent" },
              { name: "Completed", data: [3, 6, 7, 8, 9, 1, 2], tone: "success" },
            ]}
          />
        </Panel>
        <Panel title="Latest activity">
          <ActivityFeed aria-label="Latest activity" items={ACTIVITY} now={NOW} />
        </Panel>
      </div>
      <Panel title="Open tickets by project">
        <BarList
          title="Open tickets by project"
          rows={PROJECTS.filter((p) => p.open > 0).map((p) => ({
            key: p.id,
            label: p.name,
            value: p.open,
          }))}
          empty="No open tickets"
        />
      </Panel>
    </div>
  )
}
