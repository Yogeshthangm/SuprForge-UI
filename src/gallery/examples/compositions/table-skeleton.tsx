"use client"
import { TableSkeleton } from "@solonomous/solonomous-supr-ui"

export function Preview() {
  return <TableSkeleton label="Loading projects" rows={4} />
}
