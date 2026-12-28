"use client"

import { Menu } from "@base-ui/react/menu"
import { ChevronRight } from "lucide-react"
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  type ReactNode,
  type RefObject,
} from "react"

import { cn } from "../lib/cn"
import type { Material } from "../lib/material"
import { popupSurface } from "./overlay-shared"
import { ListPopupElement, closedByKeyboard } from "./select"

/** One entry of a DropdownMenu or ContextMenu (contract: Overlays). `items` on a leaf makes it a submenu. */
export type MenuItem =
  | {
      label: string
      icon?: ReactNode
      shortcut?: string
      onSelect?: () => void
      danger?: boolean
      disabled?: boolean
      /**
       * The entry points at the page already shown, so choosing it does nothing there: drawn as `aria-current="page"`
       * on its `menuitem` (1.1.0, master ruling M-46, review L-5). It is still a menu item and still calls `onSelect`.
       * Ignored on an entry that opens a submenu.
       */
      current?: boolean
      items?: MenuItem[]
    }
  | { separator: true }
  | { group: string; items: MenuItem[] }

/*
 * Menu geometry tokens (Atlas A20, ui-v4 `.ui-v4-menu__content` / `__item`). The theme sets them; each fallback is the
 * previous V1 value, so a theme that does not set them (WebAlly glass) renders exactly as before.
 *   --sf-menu-min-width        popup min width              fallback 12rem (density-scaled)   Atlas 220px
 *   --sf-menu-inset-x / -y     popup padding                fallback 4px / 4px                Atlas 0 / 4px (full-bleed rows)
 *   --sf-menu-item-px / -py    item padding                 fallback 8px / 6px                Atlas 12px / 8px
 *   --sf-menu-item-leading     item line height             fallback 20/14                    Atlas 1.5 (37 px row)
 *   --sf-menu-item-radius      item radius                  fallback --sf-radius-control      Atlas 0
 *   --sf-menu-item-highlight   highlighted / open item fill fallback --sf-accent-soft         Atlas --sf-chip (light)
 *   --sf-menu-item-focus-ring  keyboard focus outline       fallback transparent              Atlas --sf-ring (2 px, inset)
 *   --sf-menu-separator        separator colour             fallback --sf-border              Atlas --sf-border-subtle
 *   --sf-menu-separator-inset  separator side inset         fallback 0 (edge to edge)         Atlas 8px
 * The popup radius and shadow are the anchored-popup role (--sf-radius-menu, --sf-shadow-menu) from popupSurface.
 * ui-v4 draws keyboard focus as a 2 px ring outline (offset -2 px) because its chip highlight is faint (1.19:1 on white;
 * in dark chip-bg equals the popup fill). The ring token reproduces that; the transparent fallback is invisible except in
 * forced-colors mode, where it gives the focused row an outline.
 */
const MENU_ITEM_X = "px-[var(--sf-menu-item-px,calc(var(--spacing)*2))]"
const MENU_ITEM_Y = "py-[var(--sf-menu-item-py,calc(var(--spacing)*1.5))]"
// Literal class strings (Tailwind scans source text, so no interpolation).
const MENU_HIGHLIGHTED =
  "data-[highlighted]:bg-[var(--sf-menu-item-highlight,var(--sf-accent-soft))] data-[highlighted]:text-fg"
const MENU_OPEN =
  "data-[popup-open]:bg-[var(--sf-menu-item-highlight,var(--sf-accent-soft))]"
const MENU_FOCUS_RING =
  "focus-visible:outline-solid focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[color:var(--sf-menu-item-focus-ring,transparent)]"

/** The separator line of a menu: inset by `--sf-menu-separator-inset`; shared with the DropdownMenu header rule. */
export const menuSeparatorClass =
  "mx-[calc(var(--sf-menu-separator-inset,0px)_-_var(--sf-menu-inset-x,calc(var(--spacing)*1)))] my-1 h-px bg-[var(--sf-menu-separator,var(--sf-border))]"

/** The scrollable popup body every menu and submenu shares. */
export function menuPopupClass(material?: Material): string {
  return cn(
    popupSurface(material),
    "max-h-(--available-height) min-w-[var(--sf-menu-min-width,calc(var(--spacing)*48))] overflow-y-auto",
    "px-[var(--sf-menu-inset-x,calc(var(--spacing)*1))] py-[var(--sf-menu-inset-y,calc(var(--spacing)*1))]"
  )
}

/** One menu row (item or submenu trigger). Danger rows swap the text and highlight tones (no conflicting utilities). */
export function menuItemClass(danger = false): string {
  return cn(
    "min-h-control-sm flex w-full cursor-default items-center gap-2 outline-none select-none",
    "rounded-[var(--sf-menu-item-radius,var(--sf-radius-control))]",
    MENU_FOCUS_RING,
    MENU_ITEM_X,
    MENU_ITEM_Y,
    "text-sm leading-[var(--sf-menu-item-leading,calc(1.25/0.875))]",
    "data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
    danger
      ? "text-danger-text data-[highlighted]:bg-danger-soft data-[highlighted]:text-danger-text"
      : cn("text-fg", MENU_HIGHLIGHTED)
  )
}

/**
 * A menu popup that is hidden while closed (1.1.0, follow-up plan FP-3 from open question M-39/4-5; KNOWN-ISSUES.md
 * BU-3). Kit-internal: the DropdownMenu, the ContextMenu, the AccountSwitcher and every submenu draw their popup through
 * the kit-internal `ListPopupElement` of `select.tsx` with these refs, as the Select does since ruling M-48.
 *
 * Base UI keeps a closed menu drawn until its close animation ends (150 ms). Through that time the popup stayed in the
 * accessibility tree with its items and its item kept focus, so a menu opened at once beside it offered its items twice.
 * While Base UI's popup state says closed the popup is `aria-hidden="true"` and `inert`, and focus still in it moves at
 * once to the `focusTarget` given to `ListPopupElement` (the trigger, a submenu's trigger, or where focus was when a
 * context menu opened), where Base UI returns it at the end of the close, with `focusVisible` after a close from the
 * keyboard. Give `onOpenChange` to the menu's root (it records how the menu closed) and `popupRef` to the popup's `ref`.
 */
export function useClosingMenuPopup(): {
  popupRef: RefObject<HTMLDivElement | null>
  keyboardClose: RefObject<boolean>
  onOpenChange: (open: boolean, details: { event?: Event | undefined }) => void
} {
  const popupRef = useRef<HTMLDivElement | null>(null)
  const keyboardClose = useRef(false)
  const onOpenChange = useCallback(
    (open: boolean, details: { event?: Event | undefined }) => {
      if (!open) keyboardClose.current = closedByKeyboard(details.event)
    },
    []
  )
  return { popupRef, keyboardClose, onOpenChange }
}

/**
 * The focus target of the menu that holds these entries (kit-internal, 1.1.0, FP-3 review M1): the DropdownMenu's
 * trigger, or where focus was when a ContextMenu opened. The DropdownMenu and the ContextMenu give it around their
 * `MenuItems`; a submenu falls back to it when its own row cannot take focus.
 */
export const MenuFocusTargetContext =
  createContext<RefObject<HTMLElement | null> | null>(null)

/** A submenu: its trigger row in the parent menu and its own popup, hidden while closed (1.1.0, M-39/4-5). */
function Submenu({
  item,
  items,
  material,
}: {
  item: { label: string; icon?: ReactNode; disabled?: boolean }
  items: MenuItem[]
  material?: Material | undefined
}) {
  const triggerRef = useRef<HTMLDivElement | null>(null)
  const { popupRef, keyboardClose, onOpenChange } = useClosingMenuPopup()
  const menuTarget = useContext(MenuFocusTargetContext)
  // Focus still in the closing submenu goes to its row in the parent menu. An item chosen in the submenu closes the
  // whole menu in one commit, and the row then sits in the parent popup, already inert, where a browser refuses focus,
  // so it goes to the menu's own focus target instead (1.1.0, FP-3 review M1). Read when the submenu closes.
  const focusTarget = useMemo<RefObject<HTMLElement | null>>(
    () => ({
      get current() {
        const row = triggerRef.current
        if (
          menuTarget === null ||
          row === null ||
          row.closest("[inert]") === null
        )
          return row
        return menuTarget.current
      },
    }),
    [menuTarget]
  )
  return (
    <Menu.SubmenuRoot onOpenChange={onOpenChange}>
      <Menu.SubmenuTrigger
        ref={triggerRef}
        className={cn(menuItemClass(), MENU_OPEN)}
        disabled={item.disabled ?? false}
      >
        {item.icon}
        <span className="flex-1 truncate">{item.label}</span>
        <ChevronRight aria-hidden className="text-fg-subtle" />
      </Menu.SubmenuTrigger>
      <Menu.Portal>
        <Menu.Positioner
          className="z-popover outline-none"
          sideOffset={4}
          alignOffset={-4}
        >
          <Menu.Popup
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
            <MenuItems items={items} material={material} />
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.SubmenuRoot>
  )
}

/** Renders menu entries recursively; submenus open on hover and with the arrow keys (Base UI SubmenuRoot). */
export function MenuItems({
  items,
  material,
}: {
  items: MenuItem[]
  material?: Material | undefined
}) {
  return (
    <>
      {items.map((item, i) => {
        if ("separator" in item)
          return <Menu.Separator key={i} className={menuSeparatorClass} />
        if ("group" in item)
          return (
            <Menu.Group key={i}>
              <Menu.GroupLabel
                className={cn(
                  MENU_ITEM_X,
                  MENU_ITEM_Y,
                  "text-fg-subtle text-xs font-medium"
                )}
              >
                {item.group}
              </Menu.GroupLabel>
              <MenuItems items={item.items} material={material} />
            </Menu.Group>
          )
        if (item.items && item.items.length > 0)
          return (
            <Submenu
              key={i}
              item={item}
              items={item.items}
              material={material}
            />
          )
        return (
          <Menu.Item
            key={i}
            className={menuItemClass(item.danger ?? false)}
            disabled={item.disabled ?? false}
            {...(item.current ? { "aria-current": "page" as const } : {})}
            {...(item.onSelect ? { onClick: item.onSelect } : {})}
          >
            {item.icon}
            <span className="flex-1 truncate">{item.label}</span>
            {item.shortcut ? (
              <kbd className="text-fg-subtle ml-4 font-mono text-xs tracking-widest">
                {item.shortcut}
              </kbd>
            ) : null}
          </Menu.Item>
        )
      })}
    </>
  )
}
