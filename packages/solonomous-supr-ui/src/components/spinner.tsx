import { cn } from "../lib/cn"

export interface SpinnerProps {
  size?: "sm" | "md" | "lg"
  className?: string
  label?: string
}

const SIZE = {
  sm: "size-3.5 border-[1.5px]",
  md: "size-4 border-2",
  lg: "size-6 border-2",
} as const

export function Spinner({
  size = "md",
  className,
  label = "Loading",
}: SpinnerProps) {
  return (
    <span
      role="status"
      aria-label={label}
      data-slot="spinner"
      className={cn(
        "rounded-pill inline-block shrink-0 animate-spin border-current border-r-transparent",
        SIZE[size],
        className
      )}
    />
  )
}
