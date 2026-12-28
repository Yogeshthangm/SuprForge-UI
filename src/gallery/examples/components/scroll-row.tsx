"use client"
import { Card, ScrollArea, ScrollRow } from "@solonomous/solonomous-supr-ui"

import { PEOPLE, Row, Stack } from "../../demo"

const Cards = () =>
  PEOPLE.concat(PEOPLE).map((p, i) => (
    <Card key={i} variant="surface" padding="md" className="w-44 shrink-0">
      <div className="text-sm font-medium">{p.name}</div>
      <div className="text-fg-muted text-xs">{p.role}</div>
    </Card>
  ))

export function Preview() {
  return (
    <ScrollRow aria-label="People">
      <Cards />
    </ScrollRow>
  )
}

export function Variants() {
  return (
    <Stack>
      <Row label="Scroll row with arrow controls" col>
        <ScrollRow aria-label="People" controls>
          <Cards />
        </ScrollRow>
      </Row>
      <Row label="Scroll row with snapping" col>
        <ScrollRow aria-label="People" snap>
          <Cards />
        </ScrollRow>
      </Row>
      <Row label="Scroll area" col>
        <ScrollArea className="h-32 w-64">
          <ul className="flex flex-col gap-2 p-2 text-sm">
            {PEOPLE.concat(PEOPLE).map((p, i) => (
              <li key={i}>{p.name}</li>
            ))}
          </ul>
        </ScrollArea>
      </Row>
    </Stack>
  )
}
