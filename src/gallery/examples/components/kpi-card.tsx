"use client"
import { Users } from "lucide-react"
import { KpiCard, MetricCard } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

export function Preview() {
  return (
    <KpiCard
      label="Headcount"
      value="128"
      delta="+4"
      deltaTone="success"
      trend={[110, 114, 118, 121, 124, 128]}
    />
  )
}

export function Variants() {
  return (
    <Stack>
      <Row label="Delta tones">
        <KpiCard label="Headcount" value="128" delta="+4" deltaTone="success" />
        <KpiCard label="Open roles" value="6" delta="+1" deltaTone="danger" />
        <KpiCard label="On leave" value="9" delta="0" deltaTone="neutral" />
      </Row>
      <Row label="With a trend and an icon">
        <KpiCard
          label="Headcount"
          value="128"
          delta="+4"
          deltaTone="success"
          icon={<Users className="size-4" />}
          trend={[110, 114, 118, 121, 124, 128]}
        />
        <KpiCard
          label="Attrition"
          value="2.1%"
          delta="-0.4"
          deltaTone="success"
          deltaArrow
          trend={[3, 2.8, 2.6, 2.4, 2.1]}
          trendTone="warning"
        />
      </Row>
      <Row label="Inset variant and MetricCard">
        <KpiCard variant="inset" label="Interns" value="14" />
        <MetricCard label="Avg. tenure" value="3.2 y" />
        <MetricCard variant="inset" label="Avg. tenure" value="3.2 y" />
      </Row>
    </Stack>
  )
}
