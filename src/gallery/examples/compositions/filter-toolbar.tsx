"use client"
import { useState } from "react"
import { Button, FilterToolbar } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

const DEPTS = [
  { value: "eng", label: "Engineering" },
  { value: "hr", label: "People" },
  { value: "fin", label: "Finance" },
]

function Demo({ layout }: { layout?: "bar" | "sidebar" | "dialog" }) {
  const [q, setQ] = useState("")
  const [dept, setDept] = useState("all")
  return (
    <FilterToolbar
      {...(layout ? { layout, title: "Filters" } : {})}
      search={{
        value: q,
        onChange: setQ,
        label: "Search people",
        placeholder: "Search people",
      }}
      filters={[
        {
          id: "dept",
          label: "Department",
          value: dept,
          allLabel: "All departments",
          options: DEPTS,
          onChange: setDept,
        },
      ]}
      canClear={q !== "" || dept !== "all"}
      onClear={() => {
        setQ("")
        setDept("all")
      }}
      actions={layout ? undefined : <Button size="sm">Add person</Button>}
    />
  )
}

export function Preview() {
  return <Demo />
}

export function Variants() {
  return (
    <Stack>
      <Row label="Bar" col>
        <Demo />
      </Row>
      <Row label="Sidebar layout" col>
        <div className="w-72">
          <Demo layout="sidebar" />
        </div>
      </Row>
    </Stack>
  )
}
