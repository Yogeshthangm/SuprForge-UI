"use client"
import { useState } from "react"
import {
  Badge,
  Board,
  type BoardColumn,
  type BoardMove,
} from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

interface Job {
  id: string
  name: string
  due: string
  urgent?: boolean
}

const COLUMNS: BoardColumn<Job>[] = [
  {
    id: "todo",
    title: "To do",
    items: [
      { id: "1", name: "Order fabric for the Diwali range", due: "8 Dec" },
      { id: "2", name: "Call Kaveri Traders", due: "9 Dec", urgent: true },
      { id: "3", name: "Update the price list", due: "14 Dec" },
    ],
  },
  {
    id: "doing",
    title: "Doing",
    tone: "info",
    items: [{ id: "4", name: "Stock count, Pune", due: "7 Dec" }],
  },
  { id: "done", title: "Done", tone: "success", items: [], total: 0 },
]

const move = (
  columns: BoardColumn<Job>[],
  { itemId, toColumnId, toIndex }: BoardMove
) => {
  const item = columns.flatMap((c) => c.items).find((i) => i.id === itemId)
  if (!item) return columns
  return columns.map((column) => {
    const items = column.items.filter((i) => i !== item)
    if (column.id === toColumnId) items.splice(toIndex, 0, item)
    return {
      ...column,
      items,
      ...(column.total === undefined ? {} : { total: items.length }),
    }
  })
}

const card = (job: Job) => (
  <div className="flex flex-col gap-1 text-sm">
    <span>{job.name}</span>
    <span className="text-fg-muted flex items-center gap-2 text-xs">
      {job.due}
      {job.urgent ? <Badge tone="danger">Urgent</Badge> : null}
    </span>
  </div>
)

function Jobs({ refuse = false }: { refuse?: boolean }) {
  const [columns, setColumns] = useState(COLUMNS)
  return (
    <Board
      aria-label={refuse ? "Jobs, moves refused" : "Jobs"}
      columns={columns}
      getItemId={(job) => job.id}
      getItemLabel={(job) => job.name}
      renderCard={card}
      canDrop={refuse ? undefined : (job, to) => !(job.urgent && to === "todo")}
      onMove={async (to) => {
        if (refuse) {
          await new Promise((resolve) => setTimeout(resolve, 600))
          return false
        }
        setColumns((all) => move(all, to))
        return undefined
      }}
    />
  )
}

export function Preview() {
  return <Jobs />
}

export function Variants() {
  return (
    <Stack>
      <Row label="Drag a card, or Space and the arrow keys on its handle" col>
        <Jobs />
      </Row>
      <Row label="A move the server refuses goes back" col>
        <Jobs refuse />
      </Row>
      <Row label="Fixed, with more cards on the server and a closed column" col>
        <Board
          aria-label="Jobs, fixed"
          columns={COLUMNS.map((column, i) => ({
            ...column,
            ...(i === 0 ? { total: 24 } : {}),
          }))}
          getItemId={(job) => job.id}
          getItemLabel={(job) => job.name}
          renderCard={card}
        />
      </Row>
    </Stack>
  )
}
