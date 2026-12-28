"use client"
import { CodeScanner } from "@solonomous/solonomous-supr-ui"
import { useState } from "react"

export function Preview() {
  const [last, setLast] = useState("")
  return (
    <div className="flex flex-col gap-2">
      <CodeScanner onCode={setLast} />
      <p className="text-fg-muted text-sm">
        {last ? `Read: ${last}` : "Nothing read yet"}
      </p>
    </div>
  )
}
