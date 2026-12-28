"use client"
import { Separator } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

export function Preview() {
  return (
    <div className="flex w-full flex-col gap-2 text-sm">
      Above
      <Separator />
      Below
    </div>
  )
}

export function Variants() {
  return (
    <Stack>
      <Row label="Horizontal" col>
        <div className="w-full text-sm">
          Above
          <Separator className="my-2" />
          Below
        </div>
      </Row>
      <Row label="Vertical">
        <div className="flex h-8 items-center gap-3 text-sm">
          Left
          <Separator orientation="vertical" />
          Right
        </div>
      </Row>
    </Stack>
  )
}
