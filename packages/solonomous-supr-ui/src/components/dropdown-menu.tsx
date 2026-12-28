"use client"

import { Menu } from "@base-ui/react/menu"
import { useRef, type ReactElement, type ReactNode } from "react"

import {
  MenuFocusTargetContext,
  MenuItems,
  menuPopupClass,
  menuSeparatorClass,
  useClosingMenuPopup,
  type MenuItem,
} from "./menu-items"
import { ListPopupElement } from "./select"
import type { Material } from "../lib/material"

export interface DropdownMenuProps {
  /**
   * The element that opens the menu, drawn by Base UI through its `render` prop: it must pass on the props and the ref
   * it receives (an intrinsic element and the kit `Button`, `IconButton` and `TokenIconButton` do); one that drops them
   * never opens the menu.
   */
  trigger: ReactElement
  items: MenuItem[]
  /**
   * Non-interactive content above the items (an account menu's name and email). It is not a menu item: arrow keys and
   * typeahead skip it, and it is not announced as a menuitem.
   */
  header?: ReactNode
  align?: "start" | "center" | "end"
  side?: "top" | "bottom" | "left" | "right"
  material?: Material
}

/**
 * Dropdown menu on Base UI Menu: keyboard navigation, typeahead, nested submenus, groups, separators, shortcuts. From
 * the moment it closes, also through its close animation, the popup is hidden from roles, pointer and focus, and focus
 * still in it moves to the trigger (1.0.1, follow-up plan FP-3 from M-39/4-5; KNOWN-ISSUES.md BU-3).
 */
export function DropdownMenu({
  trigger,
  items,
  header,
  align = "start",
  side = "bottom",
  material,
}: DropdownMenuProps) {
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const { popupRef, keyboardClose, onOpenChange } = useClosingMenuPopup()
  return (
    <Menu.Root onOpenChange={onOpenChange}>
      <Menu.Trigger ref={triggerRef} render={trigger} />
      <Menu.Portal>
        <Menu.Positioner
          className="z-popover outline-none"
          side={side}
          align={align}
          sideOffset={6}
        >
          <Menu.Popup
            ref={popupRef}
            // Hidden from roles, pointer and focus while closed, also through the close animation (M-39/4-5).
            render={(props, state) => (
              <ListPopupElement
                {...props}
                open={state.open}
                popupRef={popupRef}
                focusTarget={triggerRef}
                keyboardClose={keyboardClose}
              />
            )}
            className={menuPopupClass(material)}
          >
            {header ? (
              <div
                data-slot="menu-header"
                className="px-[var(--sf-menu-item-px,calc(var(--spacing)*2))] py-[var(--sf-menu-item-py,calc(var(--spacing)*1.5))] text-sm"
              >
                {header}
              </div>
            ) : null}
            {header ? (
              <div role="separator" className={menuSeparatorClass} />
            ) : null}
            {/* a submenu whose row turns inert with this menu gives focus to the trigger (1.0.1, FP-3 review M1) */}
            <MenuFocusTargetContext.Provider value={triggerRef}>
              <MenuItems items={items} material={material} />
            </MenuFocusTargetContext.Provider>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  )
}
