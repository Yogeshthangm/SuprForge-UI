"use client"

import { Menu } from "@base-ui/react/menu"
import { Check, ChevronsUpDown } from "lucide-react"
import { useRef, type ReactElement, type ReactNode } from "react"

import { Avatar } from "../components/avatar"
import {
  menuItemClass,
  menuPopupClass,
  menuSeparatorClass,
  useClosingMenuPopup,
} from "../components/menu-items"
import { ListPopupElement } from "../components/select"
import { cn } from "../lib/cn"

export interface Account {
  id: string
  name: string
  role?: string
  avatar?: ReactNode
  /** This account is being switched to: the menu shows "Switching…" and ignores further picks. */
  pending?: boolean
}

export interface AccountAction {
  id: string
  label: string
  icon?: ReactNode
  /** A link row (`Menu.LinkItem`) when set, else a button row. */
  href?: string
  onClick?: () => void
}

export interface AccountSwitcherProps {
  accounts: Account[]
  /** The id of the current account (shown checked). */
  currentId: string
  onSwitch: (id: string) => void
  /** Footer menu items below a separator (Sign out, Manage accounts): reachable with the arrow keys. */
  actions?: AccountAction[]
  /** Custom trigger; default shows the current account. */
  trigger?: ReactElement
  align?: "start" | "center" | "end"
  "aria-label"?: string
}

/**
 * The account menu: every account as a radio row (the current one checked), a pending state and footer actions. From
 * the moment it closes, also through its close animation, the popup is hidden from roles, pointer and focus, and focus
 * still in it moves to the trigger (1.0.1, follow-up plan FP-3 from M-39/4-5; KNOWN-ISSUES.md BU-3).
 */
export function AccountSwitcher({
  accounts,
  currentId,
  onSwitch,
  actions,
  trigger,
  align = "end",
  "aria-label": ariaLabel,
}: AccountSwitcherProps) {
  const current = accounts.find((a) => a.id === currentId)
  const busy = accounts.some((a) => a.pending)
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const { popupRef, keyboardClose, onOpenChange } = useClosingMenuPopup()
  return (
    <Menu.Root onOpenChange={onOpenChange}>
      <Menu.Trigger
        ref={triggerRef}
        {...(trigger
          ? { render: trigger }
          : {
              "aria-label":
                ariaLabel ?? `${current?.name ?? "Account"}, switch account`,
              className:
                "border-control hover:bg-accent-soft rounded-control inline-flex items-center gap-2 border px-2 py-1 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring",
            })}
      >
        {trigger ? undefined : (
          <>
            {current?.avatar ?? (
              <Avatar name={current?.name ?? "Account"} size="sm" decorative />
            )}
            <span className="text-fg">{current?.name ?? "Account"}</span>
            <ChevronsUpDown
              aria-hidden="true"
              className="text-fg-muted size-4"
            />
          </>
        )}
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner
          className="z-popover outline-none"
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
            className={menuPopupClass()}
          >
            <Menu.RadioGroup
              value={currentId}
              onValueChange={(v) => {
                if (!busy && typeof v === "string" && v !== currentId)
                  onSwitch(v)
              }}
            >
              {accounts.map((a) => (
                <Menu.RadioItem
                  key={a.id}
                  value={a.id}
                  disabled={busy}
                  data-pending={a.pending ? "true" : undefined}
                  closeOnClick={false}
                  className={cn(menuItemClass(), "gap-3")}
                >
                  {a.avatar ?? <Avatar name={a.name} size="sm" decorative />}
                  <span className="flex min-w-0 flex-1 flex-col text-start">
                    <span className="truncate">{a.name}</span>
                    {a.role ? (
                      <span className="text-fg-muted text-xs">{a.role}</span>
                    ) : null}
                  </span>
                  {a.pending ? (
                    <span className="text-fg-muted text-xs">Switching…</span>
                  ) : (
                    <Menu.RadioItemIndicator>
                      <Check aria-hidden="true" />
                    </Menu.RadioItemIndicator>
                  )}
                </Menu.RadioItem>
              ))}
            </Menu.RadioGroup>
            {actions?.length ? (
              <>
                <Menu.Separator className={menuSeparatorClass} />
                {actions.map((act) =>
                  act.href ? (
                    <Menu.LinkItem
                      key={act.id}
                      href={act.href}
                      className={menuItemClass()}
                      onClick={act.onClick}
                    >
                      {act.icon}
                      {act.label}
                    </Menu.LinkItem>
                  ) : (
                    <Menu.Item
                      key={act.id}
                      className={menuItemClass()}
                      onClick={act.onClick}
                    >
                      {act.icon}
                      {act.label}
                    </Menu.Item>
                  )
                )}
              </>
            ) : null}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  )
}
