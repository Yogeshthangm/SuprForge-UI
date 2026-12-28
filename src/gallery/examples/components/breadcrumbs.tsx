"use client"
import { Breadcrumbs } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

export function Preview() {
  return (
    <Breadcrumbs
      items={[
        { label: "Home", href: "/dashboard" },
        { label: "People", href: "/people/employees" },
        { label: "Ananya Rao" },
      ]}
    />
  )
}

export function Variants() {
  return (
    <Stack>
      <Row label="Three levels" col>
        <Breadcrumbs
          items={[
            { label: "Home", href: "/dashboard" },
            { label: "People", href: "/people/employees" },
            { label: "Ananya Rao" },
          ]}
        />
      </Row>
      <Row label="Two levels" col>
        <Breadcrumbs
          items={[{ label: "Leave", href: "/leave" }, { label: "Approvals" }]}
        />
      </Row>
    </Stack>
  )
}
