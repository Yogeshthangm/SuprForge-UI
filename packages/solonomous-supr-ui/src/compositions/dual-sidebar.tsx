"use client"

/*
 * DualSidebar (unit S1): a two-column sidebar, an icon rail plus a section panel. Behaviour from the SuprWorks dual
 * sidebar (aio2 `layouts/dual-sidebar`), rebuilt on this library's tokens and Base UI (no Radix).
 *
 *   <DualSidebar>                              `aside` landmark named "Sidebar"; the app adds responsive visibility
 *     <SidebarRail top bottom navLabel>        72 px; `nav` named "Main"
 *       <SidebarRailItem label active href>    44 px icon button / link with a right-side tooltip
 *     <SidebarPanel header footer width open variant resizer>
 *       <SidebarPanelTitle/> <SidebarPanelLink/> <SidebarUpgradeCard/> <SidebarPanelResizer/>
 *
 * Every visible string comes from props. Colours are tokens only; the one inline style is the layout variable
 * `--sidebar-panel-w`. The app owns persistence of the width (see `useHydratedWidth`) and the "one side panel at a time"
 * rule (it controls `open` and the rail toggle's `aria-expanded` / `aria-controls`).
 */
import { useRender } from "@base-ui/react/use-render"
import { GripVerticalIcon } from "lucide-react"
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactElement,
  type ReactNode,
} from "react"

import { cn } from "../lib/cn"
import { Button, IconButton, type IconButtonProps } from "../components/button"
import { buttonClassWithGeometry } from "../components/button-class"
import { NavItem, type NavItemProps } from "../components/nav-item"
import { Tooltip } from "../components/tooltip"

/**
 * One side panel at a time (R-S1). A `DualSidebar` keeps the panels that asked to be open, in the order they opened;
 * only the newest stays open and the others are hidden with CSS (they stay mounted). A panel outside a `DualSidebar`
 * is not affected.
 */
interface PanelGroup {
  report: (id: string, open: boolean) => void
  active: string | null
}
const PanelGroupContext = createContext<PanelGroup | null>(null)
const useIsoLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect

/** Panel width bounds in px (default 380). */
export const SIDEBAR_PANEL_WIDTH = { min: 280, max: 560, default: 380 } as const

/** Clamp and round a width to the bounds; a non-finite value gives the default. */
export function clampSidebarPanelWidth(px: number): number {
  if (!Number.isFinite(px)) return SIDEBAR_PANEL_WIDTH.default
  return Math.min(
    SIDEBAR_PANEL_WIDTH.max,
    Math.max(SIDEBAR_PANEL_WIDTH.min, Math.round(px))
  )
}

const subscribeNever = () => () => {}

/**
 * A saved width (from the app's storage) applied only after hydration: the server render and the hydration pass use the
 * default width, so the markup matches; the client then switches to the clamped stored width. Without a stored value
 * (`null` / `undefined`) it is the default. The app reads and writes storage itself.
 */
export function useHydratedWidth(stored: number | null | undefined): number {
  return useSyncExternalStore(
    subscribeNever,
    () =>
      stored == null
        ? SIDEBAR_PANEL_WIDTH.default
        : clampSidebarPanelWidth(stored),
    () => SIDEBAR_PANEL_WIDTH.default
  )
}

export interface DualSidebarProps extends ComponentProps<"aside"> {
  /** Accessible name of the landmark (default "Sidebar"). */
  label?: string
  /**
   * `docked` (default): as tall as the viewport (`h-dvh`). `sheet` (P4b-2): as tall as its container (`h-full`), for
   * the sidebar inside a Sheet (the HRMS mobile nav).
   */
  variant?: "docked" | "sheet"
}

export function DualSidebar({
  label = "Sidebar",
  variant = "docked",
  className,
  ...props
}: DualSidebarProps) {
  const [order, setOrder] = useState<readonly string[]>([])
  const report = useCallback((id: string, open: boolean) => {
    setOrder((prev) => {
      if (open)
        return prev[prev.length - 1] === id
          ? prev
          : [...prev.filter((x) => x !== id), id]
      return prev.includes(id) ? prev.filter((x) => x !== id) : prev
    })
  }, [])
  const group = useMemo<PanelGroup>(
    () => ({ report, active: order[order.length - 1] ?? null }),
    [report, order]
  )
  return (
    <PanelGroupContext.Provider value={group}>
      <aside
        aria-label={label}
        data-slot="dual-sidebar"
        {...(variant === "sheet" ? { "data-variant": "sheet" } : {})}
        className={cn(
          "flex shrink-0 print:hidden",
          variant === "sheet" ? "h-full" : "h-dvh",
          className
        )}
        {...props}
      />
    </PanelGroupContext.Provider>
  )
}

export interface SidebarRailProps extends ComponentProps<"div"> {
  /** Above the nav (a menu or brand item). */
  top?: ReactNode
  /** Pinned to the bottom (for example Log out). */
  bottom?: ReactNode
  /** Accessible name of the item nav (default "Main"). */
  navLabel?: string
}

export function SidebarRail({
  top,
  bottom,
  navLabel = "Main",
  className,
  children,
  ...props
}: SidebarRailProps) {
  return (
    <div
      data-slot="sidebar-rail"
      className={cn(
        "bg-surface flex h-full w-[72px] shrink-0 flex-col items-center overflow-y-auto border-r border-border py-8",
        className
      )}
      {...props}
    >
      {top ? (
        <div className="flex flex-col items-center gap-1.5">{top}</div>
      ) : null}
      <nav
        aria-label={navLabel}
        className="mt-8 flex flex-col items-center gap-1.5"
      >
        {children}
      </nav>
      {bottom ? (
        <div className="mt-auto flex flex-col items-center gap-1.5 pt-6">
          {bottom}
        </div>
      ) : null}
    </div>
  )
}

export interface SidebarRailItemProps extends Omit<
  IconButtonProps,
  "label" | "variant" | "size" | "shape" | "children" | "aria-current"
> {
  /** Accessible name and tooltip text. */
  label: string
  /** The current section: `aria-current="page"` and the accent-soft fill. */
  active?: boolean
  /** Convenience: renders a plain link (`<a href>`). For a router link use `render`. */
  href?: string
  tooltipSide?: "right" | "left" | "top" | "bottom"
  /** The icon. */
  children: ReactNode
}

/** A 44 px icon control with a right-side tooltip: the library's `Tooltip` around an `IconButton` (`rail` size and variant). */
export function SidebarRailItem({
  label,
  active = false,
  href,
  render,
  tooltipSide = "right",
  className,
  children,
  ...props
}: SidebarRailItemProps) {
  const target = render ?? (href !== undefined ? <a href={href} /> : undefined)
  return (
    <Tooltip content={label} side={tooltipSide} sideOffset={8}>
      <IconButton
        label={label}
        size="rail"
        variant="rail"
        shape="nav"
        aria-current={active ? "page" : undefined}
        data-slot="sidebar-rail-item"
        {...(target ? { render: target } : {})}
        {...(className ? { className } : {})}
        {...props}
      >
        {children}
      </IconButton>
    </Tooltip>
  )
}

export interface SidebarPanelProps extends ComponentProps<"div"> {
  /** Above the scrolling body (for example the brand row). */
  header?: ReactNode
  /** Below the scrolling body (for example an upgrade card). */
  footer?: ReactNode
  /** Width in px; sets `--sidebar-panel-w`. Without it the class default (380 px) applies. Ignored by the sheet variant. */
  width?: number
  /** Rendered as the root's last child, outside the scrolling body. Not rendered by the sheet variant. */
  resizer?: ReactNode
  /** `docked` = beside the rail, resizable; `sheet` = inside the narrow Sheet: no resizer, default width. */
  variant?: "docked" | "sheet"
  /**
   * Controlled visibility (default true). When false the panel is hidden with CSS and stays mounted. Pair it with the
   * rail toggle's `aria-expanded` and `aria-controls` (give the panel an `id`).
   */
  open?: boolean
}

export function SidebarPanel({
  header,
  footer,
  width,
  resizer,
  variant = "docked",
  open: requestedOpen = true,
  className,
  style,
  children,
  ...props
}: SidebarPanelProps) {
  const group = useContext(PanelGroupContext)
  const fallbackId = useId()
  const panelId = props.id ?? fallbackId
  const report = group?.report
  useIsoLayoutEffect(() => {
    report?.(panelId, requestedOpen)
    return () => report?.(panelId, false)
  }, [report, panelId, requestedOpen])
  // On the first render the panel trusts its own prop; the layout effect settles it before paint.
  const open =
    requestedOpen &&
    (!group || group.active === null || group.active === panelId)
  const docked = variant === "docked"
  const withWidth =
    docked && width !== undefined
      ? ({ ...style, "--sidebar-panel-w": `${width}px` } as CSSProperties)
      : style
  return (
    <div
      data-slot="sidebar-panel"
      data-variant={variant}
      data-open={open ? "true" : "false"}
      className={cn(
        "bg-surface relative h-full min-w-0 shrink flex-col border-border [--sidebar-panel-w:380px]",
        open ? "flex" : "hidden",
        "border-r",
        docked ? "w-(--sidebar-panel-w)" : "w-(--sidebar-panel-w) max-w-full",
        className
      )}
      style={withWidth}
      {...props}
    >
      {header ? <div className="shrink-0 px-5 pt-10">{header}</div> : null}
      <div className="min-h-0 flex-1 overflow-y-auto px-3 pt-6 pb-4">
        {children}
      </div>
      {footer ? <div className="shrink-0 px-4 pb-6">{footer}</div> : null}
      {docked ? resizer : null}
    </div>
  )
}

export function SidebarPanelTitle({
  className,
  ...props
}: ComponentProps<"h2">) {
  return (
    <h2
      data-slot="sidebar-panel-title"
      className={cn(
        "text-fg-subtle px-3 pb-2 text-[13px] font-medium",
        className
      )}
      {...props}
    />
  )
}

export type SidebarPanelLinkProps = Omit<NavItemProps, "size">

/** One page row: the library's NavItem as a 40 px row (`aria-current="page"` for the current page). */
export function SidebarPanelLink(props: SidebarPanelLinkProps) {
  return <NavItem size="row" {...props} />
}

export interface SidebarPanelResizerProps extends Omit<
  ComponentProps<"div">,
  "onChange" | "children"
> {
  /** Accessible name, for example "Resize sidebar". */
  label: string
  /** Current width in px. */
  value: number
  min: number
  max: number
  /** Keyboard step in px (default 16). */
  step?: number
  /** Every change while dragging or on a key press, clamped to [min, max] and rounded. */
  onValueChange: (px: number) => void
  /** The final value when a drag ends (pointerup / pointercancel / lost capture) or after a key press. */
  onValueCommit?: (px: number) => void
}

interface ResizerDrag {
  pointerId: number
  startX: number
  startValue: number
  last: number
}

export function SidebarPanelResizer({
  label,
  value,
  min,
  max,
  step = 16,
  onValueChange,
  onValueCommit,
  className,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onLostPointerCapture,
  onKeyDown,
  ...props
}: SidebarPanelResizerProps) {
  const drag = useRef<ResizerDrag | null>(null)
  const [dragging, setDragging] = useState(false)
  const clamp = (px: number) => Math.min(max, Math.max(min, Math.round(px)))

  const endDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    const current = drag.current
    if (!current || current.pointerId !== event.pointerId) return
    drag.current = null
    setDragging(false)
    const el = event.currentTarget
    // jsdom has no pointer capture; real browsers may already have released it.
    if (
      typeof el.hasPointerCapture === "function" &&
      el.hasPointerCapture(current.pointerId)
    ) {
      el.releasePointerCapture(current.pointerId)
    }
    onValueCommit?.(current.last)
  }

  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={min}
      aria-valuemax={max}
      tabIndex={0}
      data-slot="sidebar-panel-resizer"
      data-dragging={dragging ? "true" : undefined}
      className={cn(
        "group/resizer absolute inset-y-0 -right-[3px] z-10 w-1.5 cursor-col-resize touch-none outline-none select-none print:hidden",
        "after:absolute after:inset-y-0 after:left-1/2 after:w-px after:-translate-x-1/2 after:bg-transparent after:transition-colors",
        "hover:after:bg-accent/40 focus-visible:after:bg-accent/60 data-[dragging=true]:after:bg-accent/40",
        className
      )}
      onPointerDown={(event) => {
        onPointerDown?.(event)
        if (event.defaultPrevented || event.button !== 0) return
        event.preventDefault()
        const el = event.currentTarget
        if (typeof el.setPointerCapture === "function") {
          try {
            el.setPointerCapture(event.pointerId)
          } catch {
            // The pointer is no longer active (a synthetic event); the drag still works while over the handle.
          }
        }
        drag.current = {
          pointerId: event.pointerId,
          startX: event.clientX,
          startValue: value,
          last: value,
        }
        setDragging(true)
      }}
      onPointerMove={(event) => {
        onPointerMove?.(event)
        const current = drag.current
        if (!current || current.pointerId !== event.pointerId) return
        const next = clamp(current.startValue + event.clientX - current.startX)
        if (next === current.last) return
        current.last = next
        onValueChange(next)
      }}
      onPointerUp={(event) => {
        onPointerUp?.(event)
        endDrag(event)
      }}
      onPointerCancel={(event) => {
        onPointerCancel?.(event)
        endDrag(event)
      }}
      onLostPointerCapture={(event) => {
        onLostPointerCapture?.(event)
        endDrag(event)
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.defaultPrevented) return
        let next: number
        if (event.key === "ArrowRight") next = clamp(value + step)
        else if (event.key === "ArrowLeft") next = clamp(value - step)
        else if (event.key === "Home") next = min
        else if (event.key === "End") next = max
        else return
        event.preventDefault()
        onValueChange(next)
        onValueCommit?.(next)
      }}
      {...props}
    >
      {/* The grip: a pill with grip dots, always visible so users can tell the edge resizes; accent-tinted on hover,
          focus and drag. Part of the separator, so it is also a grab target wider than the 6 px edge. */}
      <span
        aria-hidden
        data-slot="sidebar-panel-grip"
        className="rounded-pill bg-surface text-fg-muted shadow-1 group-hover/resizer:bg-accent-tint group-hover/resizer:text-accent-text group-focus-visible/resizer:bg-accent-tint group-focus-visible/resizer:text-accent-text group-data-[dragging=true]/resizer:bg-accent-tint group-data-[dragging=true]/resizer:text-accent-text absolute top-1/2 left-1/2 flex h-10 w-4 -translate-x-1/2 -translate-y-1/2 items-center justify-center border border-border transition-colors group-hover/resizer:border-accent/40 group-focus-visible/resizer:border-accent/60 group-data-[dragging=true]/resizer:border-accent/40"
      >
        <GripVerticalIcon className="size-3" strokeWidth={2} />
      </span>
    </div>
  )
}

export interface SidebarUpgradeCardProps extends Omit<
  ComponentProps<"div">,
  "title"
> {
  title: ReactNode
  description?: ReactNode
  /** `start` (default) left-aligns the text and the action; `center` centres both (aio2's Premium card). */
  align?: "start" | "center"
  /** The 1 px border (default `true`); aio2's Premium card has none. */
  bordered?: boolean
  /**
   * `sm` (default): 16 px padding, 4 px under the title, 12 px above a `sm` soft Button. `md` (P4b-2, aio2's Premium
   * card): 24 / 16 px padding, 8 px under the title, 16 px above a 36 px soft action with 24 px side padding (its text
   * is `--sf-upgrade-action-text`, else the md control text). In both sizes the title and text type read the optional
   * `--sf-upgrade-title-size|leading|weight` and `--sf-upgrade-text-size|leading` (fallbacks: 14 px semibold, 12 px).
   */
  size?: "sm" | "md"
  /** The call to action: a soft Button, or a link when `href` is given. */
  action: {
    label: string
    onClick?: () => void
    /** Convenience: renders a plain link. For a router link use `render`. */
    href?: string
    /** Render this element as the button (a router link). Wins over `href`. */
    render?: ReactElement
  }
}

const UPGRADE_TITLE =
  "text-fg text-[length:var(--sf-upgrade-title-size,var(--sf-text-sm))] leading-[var(--sf-upgrade-title-leading,calc(1.25/0.875))] [font-weight:var(--sf-upgrade-title-weight,600)]"
const UPGRADE_TEXT =
  "text-fg-muted text-[length:var(--sf-upgrade-text-size,var(--sf-text-xs))] leading-[var(--sf-upgrade-text-leading,calc(1/0.75))]"
/** The md card's action: the soft Button look at aio2's ui-v1 button md (36 px) with the card's 24 px side padding. */
const UPGRADE_ACTION_MD =
  "h-9 px-6 gap-2 [font-size:var(--sf-upgrade-action-text,var(--sf-control-text,var(--sf-text-sm)))]"

/** The md card's action: a soft button, or the link / router element it renders (no size step matches it). */
function UpgradeAction({
  action,
  className,
}: {
  action: SidebarUpgradeCardProps["action"]
  className: string
}) {
  const target =
    action.render ??
    (action.href !== undefined ? <a href={action.href} /> : undefined)
  return useRender({
    render: target,
    defaultTagName: "button",
    props: {
      "data-slot": "button",
      "data-variant": "soft",
      type: target === undefined ? "button" : undefined,
      className: buttonClassWithGeometry("soft", UPGRADE_ACTION_MD, className),
      ...(action.onClick ? { onClick: action.onClick } : {}),
      children: action.label,
    },
  })
}

/** The panel footer card: premium gradient on the surface radius. All text comes from props. */
export function SidebarUpgradeCard({
  title,
  description,
  align = "start",
  bordered = true,
  size = "sm",
  action,
  className,
  ...props
}: SidebarUpgradeCardProps) {
  const center = align === "center"
  const md = size === "md"
  const self = center ? "self-center" : "self-start"
  return (
    <div
      data-slot="sidebar-upgrade-card"
      className={cn(
        "rounded-surface from-premium-from to-premium-to flex flex-col",
        md ? "gap-4" : "gap-3",
        bordered && "border border-border",
        "bg-linear-to-b",
        md ? "px-4 py-6" : "p-4",
        center && "items-center text-center",
        className
      )}
      {...props}
    >
      <div className={cn("flex flex-col", md ? "gap-2" : "gap-1")}>
        <p className={UPGRADE_TITLE}>{title}</p>
        {description ? <p className={UPGRADE_TEXT}>{description}</p> : null}
      </div>
      {md ? (
        <UpgradeAction action={action} className={self} />
      ) : (
        <Button
          variant="soft"
          size="sm"
          className={self}
          {...(action.render
            ? { render: action.render }
            : action.href !== undefined
              ? { render: <a href={action.href} /> }
              : {})}
          {...(action.onClick ? { onClick: action.onClick } : {})}
        >
          {action.label}
        </Button>
      )}
    </div>
  )
}
