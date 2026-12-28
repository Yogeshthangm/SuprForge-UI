"use client"

import { ContextMenu as BaseContextMenu } from "@base-ui/react/context-menu"
import {
  useMemo,
  useRef,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from "react"

import { cn } from "../lib/cn"
import {
  MenuFocusTargetContext,
  MenuItems,
  menuPopupClass,
  useClosingMenuPopup,
  type MenuItem,
} from "./menu-items"
import { ListPopupElement } from "./select"
import type { Material } from "../lib/material"

export interface ContextMenuProps {
  items: MenuItem[]
  /** The area that opens the menu on right-click / long-press, and with the keyboard (Menu key or Shift+F10). */
  children: ReactNode
  material?: Material
  /**
   * Make the area a tab stop so keyboard users can reach the menu (WCAG 2.1.1; default true). Set `false` when the
   * content already holds a focusable element: the Menu key and Shift+F10 still open the menu from inside it.
   */
  focusable?: boolean
  /** Accessible name of the area when it is focusable (read with its "menu" popup hint). */
  label?: string
  className?: string
}

/** True for the keys that mean "open the context menu" on a focused element. */
const isMenuKey = (event: KeyboardEvent) =>
  event.key === "ContextMenu" || (event.key === "F10" && event.shiftKey)

/**
 * Keyboard alternative to the right-click (WCAG 2.1.1). Browsers already turn these keys into a `contextmenu` event
 * on the focused element, but not every platform and test environment does, so the trigger handles them itself and
 * raises the same event, positioned at the focused element (the Base UI trigger opens from that event).
 */
function openFromKeyboard(
  event: KeyboardEvent<HTMLElement>,
  popup: { current: HTMLElement | null }
) {
  if (!isMenuKey(event)) return
  event.preventDefault()
  const target = event.target as HTMLElement
  const rect = target.getBoundingClientRect()
  target.dispatchEvent(
    new MouseEvent("contextmenu", {
      bubbles: true,
      cancelable: true,
      clientX: rect.left,
      clientY: rect.bottom,
    })
  )
  // WAI-ARIA menu pattern: opening from the keyboard puts focus on the first item (the popup mounts a frame later).
  let tries = 0
  const focusFirst = () => {
    const first = popup.current?.querySelector<HTMLElement>(
      "[role=menuitem]:not([aria-disabled=true])"
    )
    if (first) first.focus()
    else if (tries++ < 20) requestAnimationFrame(focusFirst)
  }
  requestAnimationFrame(focusFirst)
}

/**
 * Context menu on Base UI ContextMenu; same entries (and nested submenus) as DropdownMenu. From the moment it closes,
 * also through its close animation, the popup is hidden from roles, pointer and focus, and focus still in it moves to
 * where focus was when the menu opened (the area, or a control in it), where Base UI returns it at the end of the close,
 * or to the area when the chosen item removed that control or left it inert (1.0.1, follow-up plan FP-3 from M-39/4-5
 * and its round 2 review L1; KNOWN-ISSUES.md BU-3).
 */
export function ContextMenu({
  items,
  children,
  material,
  focusable = true,
  label,
  className,
}: ContextMenuProps) {
  const { popupRef, keyboardClose, onOpenChange } = useClosingMenuPopup()
  // where focus was when the menu opened (Base UI returns it there)
  const returnTo = useRef<HTMLElement | null>(null)
  const area = useRef<HTMLDivElement | null>(null)
  // The focus target of the closing popup, read when it closes: where focus was when the menu opened, or the area when
  // the chosen item removed that element or left it inert, as a browser refuses focus there and the page would take it
  // (1.0.1, FP-3 round 2 review L1).
  const focusTarget = useMemo<RefObject<HTMLElement | null>>(
    () => ({
      get current() {
        const was = returnTo.current
        if (was === null) return null
        if (was.isConnected && was.closest("[inert]") === null) return was
        return area.current
      },
    }),
    []
  )
  return (
    <BaseContextMenu.Root
      onOpenChange={(open, details) => {
        if (open) {
          const active = document.activeElement
          returnTo.current =
            active instanceof HTMLElement && active !== document.body
              ? active
              : null
        }
        onOpenChange(open, details)
      }}
    >
      <BaseContextMenu.Trigger
        ref={area}
        // A focusable area is a button that opens a menu: the role gives it a name (its content, or `label`) and makes
        // aria-haspopup valid (WCAG 4.1.2).
        role={focusable ? "button" : undefined}
        tabIndex={focusable ? 0 : undefined}
        aria-label={focusable ? label : undefined}
        aria-haspopup="menu"
        onKeyDown={(event) => openFromKeyboard(event, popupRef)}
        className={cn(
          "rounded-control outline-none focus-visible:ring-2 focus-visible:ring-ring",
          className
        )}
      >
        {children}
      </BaseContextMenu.Trigger>
      <BaseContextMenu.Portal>
        <BaseContextMenu.Positioner className="z-popover outline-none">
          <BaseContextMenu.Popup
            ref={popupRef}
            // Hidden from roles, pointer and focus while closed, also through the close animation (M-39/4-5).
            render={(props, state) => (
              <ListPopupElement
                {...props}
                open={state.open}
                popupRef={popupRef}
                focusTarget={focusTarget}
                keyboardClose={keyboardClose}
              />
            )}
            className={menuPopupClass(material)}
          >
            {/* a submenu whose row turns inert with this menu gives focus to the same target (1.0.1, FP-3 review M1) */}
            <MenuFocusTargetContext.Provider value={focusTarget}>
              <MenuItems items={items} material={material} />
            </MenuFocusTargetContext.Provider>
          </BaseContextMenu.Popup>
        </BaseContextMenu.Positioner>
      </BaseContextMenu.Portal>
    </BaseContextMenu.Root>
  )
}
