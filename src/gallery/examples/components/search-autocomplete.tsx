"use client"
import { SearchAutocomplete } from "@solonomous/solonomous-supr-ui"

import { PEOPLE, Row, Stack } from "../../demo"

const GROUPS = [
  {
    label: "People",
    items: PEOPLE.map((p) => ({
      id: p.id,
      label: p.name,
      description: p.role,
    })),
  },
  {
    label: "Pages",
    items: [{ id: "pg1", label: "Leave approvals", href: "/leave/approvals" }],
  },
]

export function Preview() {
  return (
    <SearchAutocomplete groups={GROUPS} placeholder="Search people and pages" />
  )
}

export function Variants() {
  return (
    <Stack>
      <Row label="Grouped suggestions (type to filter)">
        <div className="w-80">
          <SearchAutocomplete
            groups={GROUPS}
            placeholder="Search people and pages"
          />
        </div>
      </Row>
      <Row label="Loading">
        <div className="w-80">
          <SearchAutocomplete
            groups={[]}
            loading
            defaultValue="ana"
            placeholder="Search"
          />
        </div>
      </Row>
      <Row label="No results">
        <div className="w-80">
          <SearchAutocomplete
            groups={[]}
            emptyText="Nothing found."
            defaultValue="zzz"
            placeholder="Search"
          />
        </div>
      </Row>
    </Stack>
  )
}
