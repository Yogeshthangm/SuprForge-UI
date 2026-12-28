"use client"
import { ImpersonationBanner } from "@solonomous/solonomous-supr-ui"

import { Frame, Row, Stack } from "../../demo"

export function Preview() {
  return <ImpersonationBanner who="Rohan Mehta" onExit={() => {}} />
}

export function Variants() {
  return (
    <Stack>
      <Row label="Bar (in flow, sticky to the top)" col>
        <ImpersonationBanner who="Rohan Mehta" onExit={() => {}} />
      </Row>
      <Row label="Pill (fixed at the bottom of its frame)" col>
        <Frame height="h-32">
          <ImpersonationBanner
            variant="pill"
            who="Rohan Mehta"
            exitLabel="Stop viewing"
            onExit={() => {}}
            className="absolute"
          />
        </Frame>
      </Row>
    </Stack>
  )
}
