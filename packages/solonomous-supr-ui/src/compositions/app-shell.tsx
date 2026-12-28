"use client"

import { Menu, PanelLeftClose, PanelLeftOpen } from "lucide-react"
import { useState, type ReactNode } from "react"

import { Breadcrumbs, type BreadcrumbItem } from "../components/breadcrumbs"
import { IconButton } from "../components/button"
import { NavItem } from "../components/nav-item"
import { Sheet } from "../components/sheet"
import { cn } from "../lib/cn"

export interface AppShellNavItem {
  id: string
  label: string
  icon: ReactNode
  /** A link when set, otherwise a button that calls `onSelect`. */
  href?: string
  badge?: ReactNode
  onSelect?: () => void
}

export interface AppShellProps {
  /** The product name or logo (top of the sidebar, and in the header on phones). */
  brand: ReactNode
  navigation: AppShellNavItem[]
  /** The id of the current destination (`aria-current="page"`). */
  activeId?: string
  /** Accessible name of the navigation landmark (default "Main"). */
  navigationLabel?: string
  breadcrumbs?: BreadcrumbItem[]
  /** Header actions (search, theme toggle, user menu). */
  actions?: ReactNode
  defaultCollapsed?: boolean
  /** The page content. */
  children: ReactNode
  className?: string
}

const MAIN_ID = "main-content"

/**
 * The product frame: skip link, a collapsible sidebar with the navigation, a header (breadcrumbs and actions) and the
 * `main` landmark. On phones the sidebar becomes a sheet behind a menu button. Landmarks: banner (header), navigation,
 * main. Put `PageHeader` (the page's `h1`) first inside `children`.
 */
export function AppShell({
  brand,
  navigation,
  activeId,
  navigationLabel = "Main",
  breadcrumbs,
  actions,
  defaultCollapsed = false,
  children,
  className,
}: AppShellProps) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed)
  const [mobileOpen, setMobileOpen] = useState(false)

  const list = (isCollapsed: boolean, onNavigate?: () => void) => (
    <nav aria-label={navigationLabel} className="flex flex-col gap-0.5">
      {navigation.map((item) => (
        <NavItem
          key={item.id}
          {...(item.href ? { href: item.href } : {})}
          icon={item.icon}
          label={item.label}
          active={activeId === item.id}
          collapsed={isCollapsed}
          {...(item.badge != null ? { badge: item.badge } : {})}
          onClick={() => {
            item.onSelect?.()
            onNavigate?.()
          }}
        />
      ))}
    </nav>
  )

  return (
    <div
      data-slot="app-shell"
      className={cn("bg-bg text-fg min-h-dvh md:flex", className)}
    >
      <a
        href={`#${MAIN_ID}`}
        className="rounded-control bg-surface text-fg z-toast shadow-2 sr-only px-4 py-2 focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:ring-2 focus:ring-ring"
      >
        Skip to main content
      </a>

      <aside
        data-slot="app-shell-sidebar"
        data-collapsed={collapsed || undefined}
        className={cn(
          "bg-surface border-border-subtle hidden shrink-0 flex-col gap-4 border-r p-3 md:flex",
          collapsed ? "w-16" : "w-64"
        )}
      >
        <div className="flex h-10 items-center justify-between gap-2 px-1">
          {collapsed ? null : (
            <div className="min-w-0 truncate font-semibold">{brand}</div>
          )}
          <IconButton
            label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            variant="ghost"
            size="sm"
            aria-expanded={!collapsed}
            onClick={() => setCollapsed((c) => !c)}
          >
            {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
          </IconButton>
        </div>
        {list(collapsed)}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header
          data-slot="app-shell-header"
          className="bg-surface z-sticky border-border-subtle sticky top-0 flex min-h-14 items-center gap-3 border-b px-4"
        >
          <div className="md:hidden">
            <Sheet
              side="left"
              open={mobileOpen}
              onOpenChange={setMobileOpen}
              trigger={
                <IconButton label="Open navigation" variant="ghost">
                  <Menu />
                </IconButton>
              }
              title={brand}
            >
              {list(false, () => setMobileOpen(false))}
            </Sheet>
          </div>
          <div className="min-w-0 flex-1">
            {breadcrumbs && breadcrumbs.length > 0 ? (
              <Breadcrumbs items={breadcrumbs} />
            ) : (
              <span className="font-semibold md:hidden">{brand}</span>
            )}
          </div>
          {actions ? (
            <div className="flex items-center gap-2">{actions}</div>
          ) : null}
        </header>

        <main
          id={MAIN_ID}
          tabIndex={-1}
          className="flex-1 p-4 outline-none md:p-6"
        >
          {children}
        </main>
      </div>
    </div>
  )
}
