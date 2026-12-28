"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"
import { useEffect, useRef, useState, type ReactNode } from "react"

import { IconButton } from "../components/button"
import { Dialog } from "../components/dialog"
import { cn } from "../lib/cn"

export interface GalleryImage {
  id: string
  src: string
  alt: string
  caption?: ReactNode
}

export interface GalleryProps {
  images: GalleryImage[]
  "aria-label": string
  className?: string
}

const FOCUS =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--sf-ring)"

/** A thumbnail grid; a thumbnail opens a dialog with the large image, previous and next (buttons and arrow keys). */
export function Gallery({ images, "aria-label": ariaLabel, className }: GalleryProps) {
  const [index, setIndex] = useState<number | null>(null)
  const thumbs = useRef<Record<string, HTMLButtonElement | null>>({})
  const last = useRef<string | null>(null)
  const current = index === null ? null : (images[index] ?? null)
  // The last picture shown, kept through the close animation.
  const [kept, setKept] = useState<GalleryImage | null>(null)
  if (current && current !== kept) setKept(current)
  const shown = current ?? kept
  const count = images.length

  const go = (d: number) =>
    setIndex((i) => (i === null ? i : (i + d + count) % count))

  const isOpen = index !== null
  useEffect(() => {
    if (!isOpen) return
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault()
        go(-1)
      } else if (e.key === "ArrowRight") {
        e.preventDefault()
        go(1)
      }
    }
    document.addEventListener("keydown", onKey, true)
    return () => document.removeEventListener("keydown", onKey, true)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- go only reads count and a state updater
  }, [isOpen, count])

  return (
    <div data-slot="gallery" className={className}>
      <ul
        aria-label={ariaLabel}
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
      >
        {images.map((img, i) => (
          <li key={img.id}>
            <button
              type="button"
              ref={(el) => {
                thumbs.current[img.id] = el
              }}
              aria-label={`Open ${img.alt}`}
              onClick={() => {
                last.current = img.id
                setIndex(i)
              }}
              className={cn("rounded-surface block w-full overflow-hidden", FOCUS)}
            >
              <img src={img.src} alt="" className="aspect-square w-full object-cover" />
            </button>
          </li>
        ))}
      </ul>
      <Dialog
        open={current !== null}
        onOpenChangeComplete={(o) => {
          if (!o) setKept(null)
        }}
        onOpenChange={(o) => {
          if (!o) {
            setIndex(null)
            const el = last.current ? thumbs.current[last.current] : null
            queueMicrotask(() => el?.focus())
          }
        }}
        title={shown?.alt ?? "Image"}
        description={shown?.caption}
        footer={
          count > 1 ? (
            <div className="flex w-full items-center justify-between gap-2">
              <IconButton label="Previous image" variant="outline" onClick={() => go(-1)}>
                <ChevronLeft aria-hidden />
              </IconButton>
              <span aria-live="polite" className="text-fg-muted text-sm tabular-nums">
                {(index ?? 0) + 1} of {count}
              </span>
              <IconButton label="Next image" variant="outline" onClick={() => go(1)}>
                <ChevronRight aria-hidden />
              </IconButton>
            </div>
          ) : undefined
        }
      >
        {shown ? (
          <img
            src={shown.src}
            alt={shown.alt}
            className="max-h-[70vh] w-full object-contain"
          />
        ) : null}
      </Dialog>
    </div>
  )
}
