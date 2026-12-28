"use client"
import { LedgerTable } from "@solonomous/solonomous-supr-ui"

export function Preview() {
  return (
    <LedgerTable
      caption="Budget"
      firstColumn="Cost head"
      columns={[
        { key: "budget", label: "Budget", numeric: true },
        { key: "spent", label: "Spent", numeric: true },
      ]}
      groups={[
        {
          key: "m",
          label: "Materials",
          rows: [
            {
              key: "cement",
              label: "Cement",
              cells: { budget: "4,000", spent: "4,600" },
              status: { label: "Over budget", tone: "danger" },
            },
            {
              key: "sand",
              label: "Sand",
              cells: { budget: "1,000", spent: "700" },
              status: { label: "On track", tone: "success" },
            },
          ],
          subtotal: { budget: "5,000", spent: "5,300" },
        },
      ]}
      total={{ budget: "5,000", spent: "5,300" }}
    />
  )
}
