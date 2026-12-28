import type { ReactNode } from "react"

import { cn } from "../lib/cn"

export interface AuthLayoutProps {
  /** The image or brand panel: left on `lg` and wider, on top below. */
  media: ReactNode
  /** The form. */
  children: ReactNode
  /** A logo or product name above the form. */
  brand?: ReactNode
  /** Below the form (terms, help links). */
  footer?: ReactNode
  /**
   * The element of the form column. Default `main` (the landmark). Pass `div` when the layout sits inside an app shell
   * that already has a `main`.
   */
  as?: "main" | "div"
  className?: string
}

/**
 * AuthLayout: the sign-in split screen. From `lg` the media panel is the left half and the form the right half; below
 * `lg` the media is a band on top and the form sits on a raised sheet that overlaps it. The form is the `main` landmark.
 */
export function AuthLayout({
  media,
  children,
  brand,
  footer,
  as: Column = "main",
  className,
}: AuthLayoutProps) {
  return (
    <div
      data-slot="auth-layout"
      className={cn(
        "bg-bg text-fg flex min-h-dvh flex-col lg:grid lg:grid-cols-2",
        className
      )}
    >
      <div
        data-slot="auth-layout-media"
        className="bg-surface-2 relative h-48 overflow-hidden lg:h-auto"
      >
        {media}
      </div>
      <Column
        data-slot="auth-layout-main"
        className="bg-surface rounded-t-dialog shadow-menu relative -mt-6 flex flex-1 flex-col justify-center gap-6 px-6 py-8 lg:mt-0 lg:rounded-none lg:px-16 lg:shadow-none"
      >
        <div className="mx-auto flex w-full max-w-sm flex-col gap-6">
          {brand ? <div data-slot="auth-layout-brand">{brand}</div> : null}
          {children}
          {footer ? (
            <footer className="text-fg-muted text-xs">{footer}</footer>
          ) : null}
        </div>
      </Column>
    </div>
  )
}
