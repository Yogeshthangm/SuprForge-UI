"use client"

import "./print-sheet.css"

import { Printer } from "lucide-react"
import type { JSX, ReactNode } from "react"

import { Button } from "../components/button"
import { cardClass } from "../components/card"
import { cn } from "../lib/cn"

/*
 * PrintSheet: a document the browser prints alone, without the page around it. From SuprOS (erp-shared/print-sheet).
 */

/** A printable document. On screen: `toolbar` and a "Print" button above the sheet, and the sheet in a region
 *  named `label`. In print: only the sheet (`[data-print-sheet]`) is printed; the shell, the menus and the toolbar
 *  are hidden. The button calls `window.print()`. */
export function PrintSheet(props: {
  label: string
  toolbar?: ReactNode
  children: ReactNode
}): JSX.Element {
  const { label, toolbar, children } = props
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">{toolbar}</div>
        <Button
          type="button"
          variant="secondary"
          onClick={() => window.print()}
        >
          <Printer aria-hidden className="size-4" />
          Print
        </Button>
      </div>
      <section
        aria-label={label}
        data-print-sheet=""
        className={cn(cardClass(), "p-6")}
      >
        {children}
      </section>
    </div>
  )
}
