"use client"

import type { ReactNode } from "react"

import { Sheet } from "../components/sheet"

/*
 * FormSheet: a form in a drawer from the right, in two widths: `default` for plain fields and `wide` for item lines or
 * a wizard. It holds no form of its own. The form's action row, marked `data-form-actions`, stays at the drawer's
 * bottom edge. Ask before typed changes are lost with `useUnsavedChanges` in `onRequestClose`. From SuprOS
 * (shell/create-sheet; its `?new=1` address hook needs Next.js, so it stays in the app).
 */

/**
 * 60rem and 90rem, never wider than the window.
 * The wide one leaves a 4.5rem strip of the page on its left from `sm` up, so a
 * 1440px window still shows the list behind it; on a phone it fills the screen.
 */
const WIDTH = {
  default: "w-[min(60rem,100vw)]",
  wide: "w-full sm:w-[min(90rem,calc(100vw_-_4.5rem))]",
} as const

/*
 * The body is a column that fills the drawer, so a short form's action row (`data-form-actions`, the last row of the
 * form) sits at the drawer's bottom edge, and a long one's stays pinned there while the panel scrolls: a full-bleed
 * row on the drawer's own surface with a top rule. The panel shows no scrollbar; the wheel, touch and
 * the keyboard still scroll it, and focus moving to a field scrolls it into view.
 */
const PANEL = [
  "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
  "[&>div:last-child]:flex [&>div:last-child]:flex-col",
  "[&>div:last-child>form]:flex-1",
  "[&_[data-form-actions]]:sticky [&_[data-form-actions]]:bottom-0 [&_[data-form-actions]]:z-10",
  "[&_[data-form-actions]]:mt-auto [&_[data-form-actions]]:-mx-4 [&_[data-form-actions]]:-mb-4",
  "[&_[data-form-actions]]:border-t [&_[data-form-actions]]:border-border [&_[data-form-actions]]:bg-surface",
  "[&_[data-form-actions]]:px-4 [&_[data-form-actions]]:py-3",
].join(" ")

export function FormSheet({
  open,
  onRequestClose,
  title,
  description,
  size = "default",
  children,
}: {
  open: boolean
  /** Called for the Close button, Escape and a click on the backdrop: a screen passes `requestClose`. */
  onRequestClose: () => void
  title: ReactNode
  description?: ReactNode
  size?: keyof typeof WIDTH
  children: ReactNode
}) {
  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        if (!next) onRequestClose()
      }}
      side="right"
      width={WIDTH[size]}
      title={title}
      description={description}
      panelClassName={PANEL}
    >
      {children}
    </Sheet>
  )
}
