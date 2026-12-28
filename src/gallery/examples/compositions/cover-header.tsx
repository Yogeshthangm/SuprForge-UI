"use client"
import {
  Avatar,
  Badge,
  Button,
  CoverHeader,
} from "@solonomous/solonomous-supr-ui"

import { PEOPLE, Row, Stack } from "../../demo"

const P = PEOPLE[0]

export function Preview() {
  return (
    <CoverHeader
      title={P.name}
      meta={P.role}
      avatar={<Avatar name={P.name} size="xl" decorative />}
      cover={<div className="bg-accent-soft h-16" />}
    />
  )
}

export function Variants() {
  return (
    <Stack>
      <Row label="Cover, avatar, badges and actions" col>
        <CoverHeader
          cover={<div className="bg-accent-soft h-28 w-full" />}
          avatar={<Avatar name={P.name} size="3xl" decorative />}
          title={P.name}
          titleSoft="she/her"
          meta={`${P.role} · Bengaluru`}
          badges={<Badge tone="success">Active</Badge>}
          actions={<Button size="sm">Message</Button>}
        />
      </Row>
      <Row label="Without a cover" col>
        <CoverHeader title="Internship batch 7" meta="Starts 12 January 2027" />
      </Row>
    </Stack>
  )
}
