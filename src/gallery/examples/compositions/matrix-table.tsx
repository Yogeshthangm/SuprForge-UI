"use client"
import { Badge, MatrixTable } from "@solonomous/solonomous-supr-ui"

const DONE: Record<string, readonly string[]> = {
  a: ["plan", "build"],
  b: ["plan"],
}

export function Preview() {
  return (
    <MatrixTable
      caption="Projects by phase"
      firstColumn="Project"
      columns={[
        { key: "plan", label: "Plan" },
        { key: "build", label: "Build" },
        { key: "test", label: "Test" },
      ]}
      rows={[
        { key: "a", header: "Tower A" },
        {
          key: "b",
          header: "Tower B",
          flags: <Badge tone="warning">Delayed</Badge>,
        },
      ]}
      renderCell={(row, column) =>
        DONE[row.key]?.includes(column.key) ? "Done" : "Not started"
      }
    />
  )
}
