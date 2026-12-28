"use client"
import { DirectoryList } from "@solonomous/solonomous-supr-ui"

export function Preview() {
  return (
    <DirectoryList
      label="Project people"
      sections={[
        {
          key: "team",
          label: "Team",
          people: [
            {
              id: "1",
              name: "Meena Iyer",
              role: "Site engineer",
              phone: "+91 98400 12345",
            },
            { id: "2", name: "Arjun Rao", role: "Buyer" },
          ],
        },
        {
          key: "vendors",
          label: "Vendors",
          people: [],
          empty: "No vendor yet",
        },
      ]}
    />
  )
}
