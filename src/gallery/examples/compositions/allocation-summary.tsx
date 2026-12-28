"use client"
import { AllocationSummary } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

const format = (n: number) => `${n} hours`

export function Preview() {
  return <AllocationSummary total={40} parts={[16, 12]} format={format} />
}

export function Variants() {
  return (
    <Stack>
      {[
        [16, 12],
        [16, 24],
        [30, 24],
      ].map((parts) => (
        <Row key={parts.join()} label={`Parts ${parts.join(" + ")}`} col>
          <AllocationSummary total={40} parts={parts} format={format} />
        </Row>
      ))}
    </Stack>
  )
}
