"use client"

import { useMemo, type JSX } from "react"
import { encode } from "uqr"

import { cn } from "../lib/cn"

export interface QrCodeProps {
  /** What the code holds: a link or a text. */
  text: string
  /** The accessible name, for example "Payment link for invoice 42". */
  label: string
  className?: string
}

/** The code as one path of unit squares, its quiet edge of four included. */
function qrPath(text: string): { size: number; path: string } {
  const code = encode(text, { border: 4, ecc: "M" })
  return {
    size: code.size,
    path: code.data
      .flatMap((row, y) =>
        row.map((dark, x) => (dark ? `M${x} ${y}h1v1h-1z` : ""))
      )
      .join(""),
  }
}

/**
 * QrCode, drawn in the browser from its text. From SuprOS (erp-shared/qr-code).
 *
 * THE ONE COLOUR EXCEPTION OF THE KIT: always dark on white with its quiet edge, in every skin. A camera cannot read a
 * code in a skin's own colours, so this is data, not decoration. Do not copy the pattern anywhere else.
 */
export function QrCode({ text, label, className }: QrCodeProps): JSX.Element {
  const { size, path } = useMemo(() => qrPath(text), [text])
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`0 0 ${size} ${size}`}
      shapeRendering="crispEdges"
      className={cn("size-64 max-w-full", className)}
    >
      <rect width={size} height={size} fill="white" />
      <path d={path} fill="black" />
    </svg>
  )
}
