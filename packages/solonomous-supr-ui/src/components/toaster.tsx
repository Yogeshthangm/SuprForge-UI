"use client"

import { Toast } from "@base-ui/react/toast"
import { X } from "lucide-react"
import {
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react"

import { cn } from "../lib/cn"
import { buttonClass } from "./button-class"
import { IconButton } from "./button"

export type ToastTone =
  "neutral" | "accent" | "success" | "warning" | "danger" | "info"

/** An action button on a toast (Undo, Reload latest). It runs `onClick`, then closes the toast. */
export interface ToastAction {
  label: ReactNode
  onClick: () => void
}

export interface ToastOptions {
  /** A node is allowed, e.g. a title with a "Demo" marker. */
  title: ReactNode
  description?: ReactNode
  tone?: ToastTone
  /** Milliseconds; 0 keeps it until dismissed. Default 5000. */
  timeout?: number
  /**
   * How urgently screen readers announce it. `low` (default) = polite, through the Notifications live region;
   * `high` = assertive (`role="alert"`). Default: `high` for `tone: 'danger'`, otherwise `low`.
   */
  priority?: "low" | "high"
  action?: ToastAction
}

/** One manager per page: `useToast()` works anywhere, `<Toaster />` renders what it holds (Base UI Toast). */
const manager = Toast.createToastManager()

/**
 * Base UI keeps no queue: a toast added while no Toaster provider is mounted would be lost. Those are held here (with
 * their own id, so `dismiss(id)` still works) and handed to the manager once a provider has mounted.
 */
let pending: { id: string; data: Parameters<typeof manager.add>[0] }[] = []
let pendingCount = 0
let liveProviders = 0

function add({
  title,
  description,
  tone = "neutral",
  timeout,
  priority,
  action,
}: ToastOptions) {
  let id = `sf-toast-pending-${++pendingCount}`
  const data: Parameters<typeof manager.add>[0] = {
    title,
    type: tone,
    priority: priority ?? (tone === "danger" ? "high" : "low"),
    ...(description ? { description } : {}),
    ...(timeout !== undefined ? { timeout } : {}),
    ...(action
      ? {
          actionProps: {
            children: action.label,
            onClick: () => {
              action.onClick()
              manager.close(id)
            },
          },
        }
      : {}),
  }
  if (liveProviders === 0) {
    pending.push({ id, data })
    return id
  }
  id = manager.add(data)
  return id
}

/** Closes a toast, or all of them; a toast still waiting for a Toaster is dropped. */
function close(id?: string) {
  pending = id === undefined ? [] : pending.filter((p) => p.id !== id)
  manager.close(id)
}

/** Renders nothing; once the provider is mounted it hands the held toasts to the manager. */
function FlushPending() {
  useEffect(() => {
    liveProviders++
    // A child effect runs before the provider's own subscription, so hand the toasts over a microtask later.
    queueMicrotask(() => {
      if (liveProviders === 0) return
      const held = pending
      pending = []
      held.forEach(({ id, data }) => manager.add({ ...data, id }))
    })
    return () => {
      liveProviders--
    }
  }, [])
  return null
}

/** Returns `toast()` (adds a toast, returns its id) and `dismiss()`. */
export function useToast() {
  return {
    toast: (options: ToastOptions) => add(options),
    dismiss: (id?: string) => close(id),
  }
}

/** Options of the imperative `toast()` calls (the sonner surface the HRMS app uses). */
export interface ToastCallOptions {
  description?: ReactNode
  /** Milliseconds before it closes; 0 or Infinity keeps it until dismissed. Default 5000. */
  duration?: number
  action?: ToastAction
  priority?: "low" | "high"
}

function call(tone: ToastTone, title: ReactNode, opts: ToastCallOptions = {}) {
  const { duration, ...rest } = opts
  // Polite by default for every tone (as sonner): one copy in the DOM. `priority: "high"` opts in to the assertive copy.
  return add({
    title,
    tone,
    priority: "low",
    ...rest,
    ...(duration !== undefined
      ? { timeout: Number.isFinite(duration) ? duration : 0 }
      : {}),
  })
}

/**
 * Imperative toasts, callable anywhere (no hook): `toast(title, opts?)`, `toast.success`, `toast.error`, `toast.info`;
 * each returns the toast id, and `toast.dismiss(id?)` closes one (or all). They use the same manager as `useToast()`
 * and render through the mounted `<Toaster />`.
 */
export const toast = Object.assign(
  (title: ReactNode, opts?: ToastCallOptions) => call("neutral", title, opts),
  {
    success: (title: ReactNode, opts?: ToastCallOptions) =>
      call("success", title, opts),
    error: (title: ReactNode, opts?: ToastCallOptions) =>
      call("danger", title, opts),
    info: (title: ReactNode, opts?: ToastCallOptions) =>
      call("info", title, opts),
    dismiss: (id?: string) => close(id),
  }
)

export type ToastAppearance = "bar" | "dot"

const toneBar: Record<ToastTone, string> = {
  neutral: "before:bg-border-strong",
  accent: "before:bg-accent",
  success: "before:bg-success",
  warning: "before:bg-warning",
  danger: "before:bg-danger",
  info: "before:bg-info",
}

const toneDot: Record<ToastTone, string> = {
  neutral: "before:bg-accent",
  accent: "before:bg-accent",
  success: "before:bg-success",
  warning: "before:bg-warning",
  danger: "before:bg-danger",
  info: "before:bg-info",
}

function ToastList({ appearance }: { appearance: ToastAppearance }) {
  const { toasts } = Toast.useToastManager()
  return toasts.map((t) => {
    const tone = (t.type ?? "neutral") as ToastTone
    const dot = appearance === "dot"
    return (
      <Toast.Root
        key={t.id}
        toast={t}
        {...(dot ? { "data-appearance": "dot" } : {})}
        className={cn(
          // Atlas (ui-v4 `.ui-v4-toast`): radius-md + shadow-lg = the menu radius and dialog shadow roles; WebAlly glass
          // maps both to its overlay radius and shadow, so it is unchanged. SuprWorks sets --sf-radius-toast / --sf-shadow-toast.
          "sf-mat-floating text-fg relative flex w-full gap-3 overflow-hidden border border-border outline-none",
          "rounded-[var(--sf-radius-toast,var(--sf-radius-menu))] shadow-[var(--sf-shadow-toast,var(--sf-shadow-dialog))]",
          dot
            ? "min-h-12 items-center py-2.5 pr-2.5 pl-4 before:size-1.5 before:shrink-0 before:rounded-full before:shadow-[0_0_10px] before:content-['']"
            : "items-start p-4 pl-5 before:absolute before:inset-y-0 before:left-0 before:w-1 before:content-['']",
          dot
            ? (toneDot[tone] ?? toneDot.neutral)
            : (toneBar[tone] ?? toneBar.neutral),
          "transition-[opacity,translate] duration-(--sf-duration-base) ease-(--sf-ease) data-[ending-style]:opacity-0 data-[starting-style]:translate-y-2 data-[starting-style]:opacity-0"
        )}
      >
        <Toast.Content className="min-w-0 flex-1">
          <Toast.Title
            className={
              dot
                ? "text-fg text-[13px] font-normal"
                : "text-fg text-sm font-semibold"
            }
          />
          <Toast.Description className="text-fg-muted mt-0.5 text-sm" />
        </Toast.Content>
        {t.actionProps ? (
          <Toast.Action
            className={buttonClass("ghost", "sm", "text-accent-text shrink-0")}
          />
        ) : null}
        <Toast.Close
          // Base UI hides it from assistive technology until the pile is opened, though it can be focused all along
          aria-hidden={false}
          render={
            <IconButton
              label="Dismiss notification"
              size="sm"
              className="text-fg-muted hover:text-fg -mt-2 -mr-2"
            >
              <X aria-hidden />
            </IconButton>
          }
        />
      </Toast.Root>
    )
  })
}

/*
 * Single live region per page. A screen reader announces a change only inside a live region that already existed, so
 * the Notifications region must be in the page before the first toast — on every route that can raise one. Apps
 * therefore mount `<Toaster />` in the ROOT layout; a second `<Toaster />` (e.g. one kept in a shell) renders nothing,
 * so there is never a duplicate region or a toast shown twice. The first mounted instance owns the region (its `limit`
 * applies); when it unmounts, the next one takes over.
 */
const mountedToasters: object[] = []
const toasterListeners = new Set<() => void>()
const subscribeToasters = (listener: () => void) => {
  toasterListeners.add(listener)
  return () => toasterListeners.delete(listener)
}
const notifyToasters = () => toasterListeners.forEach((listener) => listener())

/** The theme's Toaster defaults, read from `<html>` (`--sf-toast-limit`, `--sf-toast-appearance`) and followed when the theme changes. */
function readToastTheme(): { limit: number; appearance: ToastAppearance } {
  if (typeof document === "undefined") return { limit: 3, appearance: "bar" }
  const style = getComputedStyle(document.documentElement)
  const rawLimit = style.getPropertyValue("--sf-toast-limit").trim()
  const limit =
    rawLimit !== "" && Number.isFinite(Number(rawLimit)) ? Number(rawLimit) : 3
  const appearance =
    style.getPropertyValue("--sf-toast-appearance").trim() === "dot"
      ? "dot"
      : "bar"
  return { limit, appearance }
}

function useToastTheme() {
  const [theme, setTheme] = useState<{
    limit: number
    appearance: ToastAppearance
  }>({
    limit: 3,
    appearance: "bar",
  })
  useEffect(() => {
    const update = () =>
      setTheme((old) => {
        const next = readToastTheme()
        return old.limit === next.limit && old.appearance === next.appearance
          ? old
          : next
      })
    update()
    const observer = new MutationObserver(update)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style", "data-theme", "data-brand"],
    })
    return () => observer.disconnect()
  }, [])
  return theme
}

/**
 * Mount once near the root of the page (root layout). Renders Base UI's Notifications region (`role="region"`,
 * `aria-live="polite"`, `aria-label="Notifications"`, F6 moves focus to it); polite toasts are announced from it,
 * `priority: 'high'` toasts through an assertive `role="alert"` copy. Idempotent: extra instances render nothing.
 */
export function Toaster({
  limit: limitProp,
  appearance: appearanceProp,
}: {
  /** Toasts shown at once; `Infinity` or `0` stacks them all. Default: the theme's `--sf-toast-limit`, else 3. */
  limit?: number
  /** `bar`: a tone bar on the left edge. `dot`: a small tone dot before the text. Default: the theme's `--sf-toast-appearance`, else `bar`. */
  appearance?: ToastAppearance
}) {
  const themed = useToastTheme()
  const limit = limitProp ?? themed.limit
  const appearance = appearanceProp ?? themed.appearance
  const [id] = useState(() => ({})) // identity token, unique across React roots
  const owner = useSyncExternalStore(
    subscribeToasters,
    () => mountedToasters[0] === id,
    () => false
  )
  useEffect(() => {
    mountedToasters.push(id)
    notifyToasters()
    return () => {
      mountedToasters.splice(mountedToasters.indexOf(id), 1)
      notifyToasters()
    }
  }, [id])
  if (!owner) return null
  return (
    <Toast.Provider
      toastManager={manager}
      limit={limit <= 0 ? Infinity : limit}
    >
      <FlushPending />
      <Toast.Portal>
        <Toast.Viewport
          data-slot="toaster"
          className="z-toast fixed right-4 bottom-[var(--sf-toast-bottom,var(--sf-toast-offset,1rem))] flex w-[min(22rem,calc(100vw-2rem))] flex-col gap-2 outline-none print:hidden"
        >
          <ToastList appearance={appearance} />
        </Toast.Viewport>
      </Toast.Portal>
    </Toast.Provider>
  )
}
