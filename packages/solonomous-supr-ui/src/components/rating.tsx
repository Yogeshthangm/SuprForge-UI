"use client"

import { Radio } from "@base-ui/react/radio"
import { RadioGroup } from "@base-ui/react/radio-group"
import { Star } from "lucide-react"
import { useState } from "react"

import { cn } from "../lib/cn"

export interface RatingProps {
  /** 0 to `max`; 0 or undefined is no rating. */
  value?: number
  defaultValue?: number
  onValueChange?: (value: number) => void
  max?: number
  readOnly?: boolean
  /** The accessible name of the rating. */
  label: string
  name?: string
  className?: string
}

const FOCUS =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--sf-ring)"

/** A star rating. Read-only: stars with the text "4 out of 5". Interactive: a radio group, one radio per star, arrow keys. */
export function Rating({
  value,
  defaultValue = 0,
  onValueChange,
  max = 5,
  readOnly = false,
  label,
  name,
  className,
}: RatingProps) {
  const [inner, setInner] = useState(defaultValue)
  const current = value ?? inner
  const stars = Array.from({ length: max }, (_, i) => i + 1)

  if (readOnly)
    return (
      <span
        role="img"
        aria-label={`${label}: ${current} out of ${max}`}
        data-slot="rating"
        data-readonly
        className={cn("inline-flex items-center gap-0.5", className)}
      >
        {stars.map((n) => (
          <Star
            key={n}
            aria-hidden
            className={cn("size-5", n <= current ? "fill-accent text-accent" : "text-fg-muted")}
          />
        ))}
      </span>
    )

  return (
    <RadioGroup
      value={String(current)}
      onValueChange={(v) => {
        const n = Number(v)
        if (value === undefined) setInner(n)
        onValueChange?.(n)
      }}
      aria-label={label}
      name={name}
      data-slot="rating"
      className={cn("inline-flex items-center gap-0.5", className)}
    >
      {stars.map((n) => (
        <Radio.Root
          key={n}
          value={String(n)}
          aria-label={`${n} ${n === 1 ? "star" : "stars"}`}
          className={cn("rounded-control inline-flex cursor-pointer p-0.5", FOCUS)}
        >
          <Star
            aria-hidden
            className={cn("size-5", n <= current ? "fill-accent text-accent" : "text-fg-muted")}
          />
        </Radio.Root>
      ))}
    </RadioGroup>
  )
}
