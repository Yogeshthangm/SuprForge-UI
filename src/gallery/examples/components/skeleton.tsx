"use client"
import { Skeleton, SkeletonList } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

export function Preview() {
  return (
    <div className="flex w-full flex-col gap-2">
      <Skeleton className="h-4 w-1/2" />
      <Skeleton className="h-4 w-full" />
    </div>
  )
}

export function Variants() {
  return (
    <Stack>
      <Row label="Tones" col>
        <Skeleton tone="strong" className="h-4 w-64" />
        <Skeleton tone="soft" className="h-4 w-64" />
      </Row>
      <Row label="Without the pulse" col>
        <Skeleton pulse={false} className="h-4 w-64" />
      </Row>
      <Row label="A list of loading rows" col>
        <SkeletonList count={3} label="Loading people" />
      </Row>
    </Stack>
  )
}
