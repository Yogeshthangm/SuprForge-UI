"use client"
import { Button, HeroCard, Badge } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

export function Preview() {
  return <HeroCard eyebrow="Welcome" title="Good morning, Ananya" />
}

export function Variants() {
  return (
    <Stack>
      <Row label="Brand tone" col>
        <HeroCard
          eyebrow="Welcome back"
          title="Good morning,"
          titleSoft="Ananya"
          body="You have 3 leave requests waiting for a decision."
          chips={<Badge tone="accent">3 pending</Badge>}
          actions={<Button size="sm">Review requests</Button>}
        />
      </Row>
      <Row label="Photo tone" col>
        <HeroCard
          tone="photo"
          title="Intern batch 7 starts on Monday"
          media={<div className="bg-surface-3 h-full min-h-32 w-full" />}
          actions={
            <Button size="sm" variant="outline">
              See schedule
            </Button>
          }
        />
      </Row>
    </Stack>
  )
}
