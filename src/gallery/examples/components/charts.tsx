"use client"
import { AreaChart, BarChart } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

const LABELS = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
const SERIES = [
  { name: "Joiners", data: [4, 6, 3, 8, 5, 7], tone: "accent" as const },
  { name: "Leavers", data: [1, 2, 2, 1, 3, 1], tone: "danger" as const },
]

export function Preview() {
  return (
    <AreaChart
      label="Headcount trend"
      labels={LABELS}
      series={[SERIES[0]!]}
      height={90}
      legend={false}
      dataTable="none"
    />
  )
}

export function Variants() {
  return (
    <Stack>
      <Row label="Area chart with a legend" col>
        <AreaChart
          label="Joiners and leavers"
          labels={LABELS}
          series={SERIES}
        />
      </Row>
      <Row label="Bar chart" col>
        <BarChart label="Joiners and leavers" labels={LABELS} series={SERIES} />
      </Row>
      <Row label="One series, points, no legend" col>
        <AreaChart
          label="Joiners"
          labels={LABELS}
          series={[SERIES[0]!]}
          points
          legend={false}
        />
      </Row>
    </Stack>
  )
}
