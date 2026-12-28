"use client"
import { PrintSheet } from "@solonomous/solonomous-supr-ui"

export function Preview() {
  return (
    <PrintSheet label="Purchase order PO-0001">
      <p className="font-semibold">Purchase order PO-0001</p>
      <p className="text-fg-muted text-sm">Only this card is printed.</p>
    </PrintSheet>
  )
}
