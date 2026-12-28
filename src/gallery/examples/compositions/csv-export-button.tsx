"use client"
import { CsvExportButton } from "@solonomous/solonomous-supr-ui"

export function Preview() {
  return (
    <CsvExportButton
      fileName="people"
      columns={[
        { key: "name", label: "Name", value: (r: { name: string }) => r.name },
      ]}
      fetchPage={async () => ({
        items: [{ name: "Meena Iyer" }, { name: "Arjun Rao" }],
        hasMore: false,
      })}
    />
  )
}
