"use client"
import { QrCode } from "@solonomous/solonomous-supr-ui"

export function Preview() {
  return (
    <QrCode
      text="https://example.com/pay/42"
      label="Payment link"
      className="size-32"
    />
  )
}
