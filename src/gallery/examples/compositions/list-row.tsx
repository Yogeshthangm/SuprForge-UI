"use client"
import {
  Avatar,
  Badge,
  ItemList,
  ListRow,
} from "@solonomous/solonomous-supr-ui"

import { PEOPLE, Row, Stack } from "../../demo"

function List({ divided }: { divided?: boolean }) {
  return (
    <ItemList aria-label="People" {...(divided ? { divided } : {})}>
      {PEOPLE.slice(0, 3).map((p, i) => (
        <ListRow
          key={p.id}
          leading={<Avatar name={p.name} size="md" decorative />}
          title={p.name}
          meta={p.role}
          badges={i === 0 ? <Badge tone="success">Active</Badge> : undefined}
          trailing={<span className="text-fg-muted text-xs">Bengaluru</span>}
          onClick={() => {}}
        />
      ))}
    </ItemList>
  )
}

export function Preview() {
  return <List />
}

export function Variants() {
  return (
    <Stack>
      <Row label="List of rows" col>
        <List />
      </Row>
      <Row label="Divided" col>
        <List divided />
      </Row>
    </Stack>
  )
}
