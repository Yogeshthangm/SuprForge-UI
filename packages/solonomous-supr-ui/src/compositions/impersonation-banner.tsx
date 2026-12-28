import type { ReactNode } from "react"

import { Button } from "../components/button"
import { cn } from "../lib/cn"

export interface ImpersonationBannerProps {
  /** Who is being viewed as (a name, or a name with a role). */
  who: ReactNode
  onExit: () => void
  exitLabel?: string
  /** `bar`: full-width at the top of the page. `pill`: a compact floating pill that stays visible while scrolling. */
  variant?: "bar" | "pill"
  className?: string
}

/**
 * ImpersonationBanner: the admin is viewing the app as someone else. `role="status"` on the warning tokens. The bar is
 * in flow (put it first in the page; it is sticky to the top); the pill is fixed at the bottom centre.
 */
export function ImpersonationBanner({
  who,
  onExit,
  exitLabel = "Exit view",
  variant = "bar",
  className,
}: ImpersonationBannerProps) {
  const pill = variant === "pill"
  return (
    <div
      role="status"
      data-slot="impersonation-banner"
      data-variant={variant}
      className={cn(
        "bg-warning-soft text-warning-text flex items-center gap-3 border border-warning text-sm",
        pill
          ? "z-sticky rounded-pill shadow-menu fixed bottom-[calc(var(--spacing)*18+env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 py-1 ps-4 pe-1 md:bottom-4"
          : "z-sticky sticky top-0 w-full justify-center border-x-0 border-t-0 px-4 py-2",
        className
      )}
    >
      <span>
        Viewing as <strong className="font-control">{who}</strong>
      </span>
      <Button variant="outline" size="sm" onClick={onExit}>
        {exitLabel}
      </Button>
    </div>
  )
}
