"use client"
import { ReportTable } from "@solonomous/solonomous-supr-ui"
import { useState } from "react"

export function Preview() {
  const [rows, setRows] = useState([
    { id: "1", name: "Cement", quantity: "120 bags" },
    { id: "2", name: "Sand", quantity: "40 t" },
  ])
  return (
    <ReportTable
      label="Stock"
      caption="Stock on hand"
      rows={rows}
      columns={[
        { id: "name", header: "Item", accessorKey: "name" },
        { id: "quantity", header: "On hand", accessorKey: "quantity" },
      ]}
      rowId={(row) => row.id}
      pending={false}
      onRetry={() => {}}
      emptyTitle="No stock"
      emptyText="Nothing is in this store."
      hasMore={rows.length < 3}
      loadingMore={false}
      onMore={() =>
        setRows([...rows, { id: "3", name: "Steel", quantity: "6 t" }])
      }
    />
  )
}
