"use client"
import { Badge, Button, PageHeader } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

export function Preview() {
  return <PageHeader title="People" description="Everyone in the workspace." />
}

export function Variants() {
  return (
    <Stack>
      <Row label="Page level with breadcrumbs, status and actions" col>
        <PageHeader
          breadcrumbs={[
            { label: "Home", href: "/dashboard" },
            { label: "People" },
          ]}
          title="People"
          description="Everyone in the workspace."
          status={<Badge tone="success">Live</Badge>}
          actions={<Button size="sm">Add person</Button>}
        />
      </Row>
      <Row label="With eyebrow, soft title and back link" col>
        <PageHeader
          eyebrow="Internships"
          title="Batch 7"
          titleSoft="January 2027"
          backHref="/gallery"
          backLabel="Back to the gallery"
        />
      </Row>
      <Row label="Section level" col>
        <PageHeader
          level="section"
          title="Leave balance"
          description="Per leave type."
          action={
            <Button size="sm" variant="outline">
              Export
            </Button>
          }
        />
      </Row>
    </Stack>
  )
}
