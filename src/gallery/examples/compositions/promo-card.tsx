"use client"
import { Button, PromoBanner, PromoCard } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

export function Preview() {
  return (
    <PromoCard title="Invite your team" body="Add colleagues in a minute." />
  )
}

export function Variants() {
  return (
    <Stack>
      <Row label="Card" col>
        <PromoCard
          title="Invite your team"
          body="Add colleagues in a minute."
          action={<Button size="sm">Invite</Button>}
        />
      </Row>
      <Row label="Banner with media" col>
        <PromoBanner
          title="Performance reviews open on Monday"
          body="Managers can start from the template."
          media={<div className="rounded-surface bg-accent-soft size-16" />}
          action={
            <Button size="sm" variant="outline">
              See the schedule
            </Button>
          }
        />
      </Row>
    </Stack>
  )
}
