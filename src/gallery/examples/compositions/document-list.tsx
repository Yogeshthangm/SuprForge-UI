"use client"
import { DocumentList, Button } from "@solonomous/solonomous-supr-ui"

export function Preview() {
  return (
    <DocumentList
      label="Documents"
      groups={[
        {
          key: "drawings",
          label: "Drawings",
          items: [
            {
              id: "2",
              name: "Ground floor.pdf",
              meta: "Added 7 Dec 2026",
              revision: 2,
              older: [{ id: "1", name: "Ground floor.pdf", revision: 1 }],
              actions: (
                <Button variant="ghost" size="sm">
                  Open
                </Button>
              ),
            },
          ],
        },
        { key: "bills", label: "Bills", items: [], empty: "No bill yet" },
      ]}
    />
  )
}
