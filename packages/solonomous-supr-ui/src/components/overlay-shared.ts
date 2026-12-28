import {
  useCallback,
  useRef,
  type KeyboardEvent as ReactKeyboardEvent,
  type RefCallback,
  type RefObject,
} from "react"

import { cn } from "../lib/cn"
import { materialClass, type Material } from "../lib/material"

/** Surface materials an overlay can take. Alias of the library's one `Material` type (kept for existing imports). */
export type OverlayMaterial = Material

/** Enter/exit motion for anchored popups (menus, popovers, tooltips); Base UI sets the data attributes and `--transform-origin`. */
export const popupMotion =
  "origin-(--transform-origin) transition-[opacity,scale] duration-(--sf-duration-fast) ease-(--sf-ease) data-[starting-style]:scale-95 data-[starting-style]:opacity-0 data-[ending-style]:scale-95 data-[ending-style]:opacity-0"

/**
 * THE anchored popup surface recipe: Select, Combobox, DropdownMenu, ContextMenu, Popover and Tooltip all call it, so
 * fill, border, radius, elevation and motion cannot drift between them. `material` swaps the fill for a `sf-mat-*`
 * recipe; `tone: 'inverse'` is the tooltip's inverted chip (fg fill, bg text).
 * Geometry is the anchored-popup role: `--sf-radius-menu` and `--sf-shadow-menu` (Atlas: ui-v4 menu/select content =
 * radius-md 10 px + shadow-md; WebAlly glass maps both to its overlay radius and shadow, so it is unchanged).
 * Without a material the fill is `bg-overlay` with the look's control backdrop (OD-20): a translucent overlay token
 * (the WebAlly glass looks) is frosted, not see-through; solid looks set `--sf-mat-backdrop-control` to `none`, and
 * the material kill switch in base.css turns it off for reduced transparency.
 */
export function popupSurface(
  material?: Material,
  tone: "surface" | "inverse" = "surface"
): string {
  if (tone === "inverse")
    return cn(
      popupMotion,
      "rounded-control bg-fg text-bg shadow-2 outline-none"
    )
  return cn(
    popupMotion,
    "rounded-menu text-fg shadow-menu border outline-none",
    material
      ? materialClass(material)
      : "bg-overlay border-border [backdrop-filter:var(--sf-mat-backdrop-control,none)] [-webkit-backdrop-filter:var(--sf-mat-backdrop-control,none)]"
  )
}

/** One row inside any popup list (select option, combobox option, palette row). Menus use `menuItemClass` (menu-items.tsx). */
export const popupItemClass =
  "flex min-h-control-sm w-full cursor-default select-none items-center gap-2 rounded-control px-2 py-1.5 text-sm text-fg outline-none data-[highlighted]:bg-accent-soft data-[highlighted]:text-fg data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0"

const FOCUSABLE =
  'a[href], area[href], button, input, select, textarea, summary, iframe, audio[controls], video[controls], [contenteditable]:not([contenteditable="false"]), [tabindex]'

function isVisible(el: HTMLElement): boolean {
  if (el.closest("[hidden],[inert]")) return false
  // Browsers: checkVisibility() covers display:none ancestors, content-visibility and visibility:hidden. jsdom has no
  // layout, so it falls back to the element's own computed style.
  if (typeof el.checkVisibility === "function")
    return el.checkVisibility({ visibilityProperty: true })
  const style = getComputedStyle(el)
  return style.display !== "none" && style.visibility !== "hidden"
}

/**
 * The elements Tab visits inside `root`, in DOM order: focusable, `tabIndex >= 0` (so roving-tabindex items, Base UI's
 * visually hidden native inputs and `tabindex="-1"` targets are skipped), enabled, visible and not inert. A native radio
 * group contributes only its checked radio (or its first one). Base UI focus guards are never part of the content.
 */
export function tabbablesIn(root: HTMLElement | null): HTMLElement[] {
  if (!root) return []
  const radioSeen = new Set<string>()
  const out: HTMLElement[] = []
  for (const el of Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE))) {
    if (el.tabIndex < 0 || el.hasAttribute("data-base-ui-focus-guard")) continue
    if (
      el.matches(":disabled") ||
      (el instanceof HTMLInputElement && el.type === "hidden")
    )
      continue
    if (!isVisible(el)) continue
    if (el instanceof HTMLInputElement && el.type === "radio" && el.name) {
      if (radioSeen.has(el.name)) continue
      const checked = root.querySelector<HTMLInputElement>(
        `input[type="radio"][name="${CSS.escape(el.name)}"]:checked`
      )
      if (checked && checked !== el) continue
      radioSeen.add(el.name)
    }
    out.push(el)
  }
  return out
}

/** First element Tab would reach inside `root` (fields and controls of a dialog body), or null. */
export function focusFirstIn(root: HTMLElement | null): HTMLElement | null {
  return tabbablesIn(root)[0] ?? null
}

/**
 * Modal Tab containment (WAI-ARIA APG dialog pattern), synchronous. Wire it as the modal popup's `onKeyDown`:
 * Tab on the last tabbable element moves focus to the first, Shift+Tab on the first (or on the popup itself) moves to
 * the last, in the same task as the key press.
 *
 * Why: Base UI's modal focus manager wraps with aria-hidden focus-guard spans placed OUTSIDE the popup and moves focus
 * back in on the next animation frame (`enqueueFocus` → requestAnimationFrame). For that frame `document.activeElement`
 * is a guard outside the `role="dialog"` element (measured on the flat "Close period" alert dialog: 7 of 14 presses).
 * Handling the wrap here means focus never leaves the dialog; the guards stay as Base UI's fallback (no tabbable
 * content, VoiceOver cursor). Keys from nested portalled popups (a Select or Menu opened inside the dialog) are left to
 * those popups.
 */
export function containModalTab(
  event: ReactKeyboardEvent<HTMLElement>,
  root: HTMLElement | null
): void {
  if (
    event.key !== "Tab" ||
    event.defaultPrevented ||
    event.altKey ||
    event.ctrlKey ||
    event.metaKey
  )
    return
  if (!root || !(event.target instanceof Node) || !root.contains(event.target))
    return
  const items = tabbablesIn(root)
  if (items.length === 0) return // Base UI already stops Tab when the modal has nothing tabbable.
  const first = items[0]!
  const last = items[items.length - 1]!
  const active = root.ownerDocument.activeElement
  if (event.shiftKey ? active === first || active === root : active === last) {
    event.preventDefault()
    ;(event.shiftKey ? last : first).focus()
  }
}

/**
 * An open layer above a kit overlay that has no backdrop of its own, seen from inside the overlay's popup: the field of
 * an open kit list (the Select's trigger or the Combobox's input, role `combobox`), or the trigger of an open popup
 * (Base UI sets `aria-haspopup` with `aria-expanded="true"` on Popover, Menu, Select and Dialog triggers). A disclosure or
 * accordion button sets `aria-expanded` but no `aria-haspopup`, so it does not count; neither does a tooltip.
 */
const OPEN_INNER_LAYER =
  '[role="combobox"][aria-expanded="true"], [aria-haspopup]:not([aria-haspopup="false"])[aria-expanded="true"]'

/** What `useKeepOpenOnInnerLayerOutsidePress` reads of Base UI's change details (`Dialog.Root` and `Drawer.Root`). */
export interface OverlayChangeDetails {
  reason: string
  cancel: () => void
}

/** What a kit overlay wires up from `useKeepOpenOnInnerLayerOutsidePress`. */
export interface InnerLayerOutsidePress<T extends HTMLElement> {
  /** The overlay popup's `ref`: it sets `popupRef` and listens for presses only while the popup is mounted. */
  attachPopup: RefCallback<T>
  /** Call first in Base UI's `onOpenChange`; true when it cancelled the change (then report nothing to the caller). */
  keepOpen: (open: boolean, details: OverlayChangeDetails) => boolean
}

/**
 * A press outside a kit modal overlay (Dialog, Sheet, Drawer) closes only the topmost open layer, as Radix's
 * DismissableLayer and the APG dialog pattern do. With a kit list (FP-2b) or a popup with no backdrop of its own (the
 * Popover; FP-2c) open from inside the overlay, a press on the overlay's backdrop closes that layer and the overlay
 * stays; the next press closes the overlay (rows M-49/FP2b and M-49/FP2c of the dropdowns follow-up plan). Without this,
 * Base UI closed the overlay on the same press (reason `outside-press`), with what was typed in it. Menus need nothing
 * here: the kit DropdownMenu and ContextMenu are modal and a press outside them lands on their own backdrop.
 *
 * Whether such a layer was open is read as the press begins (a capture-phase `pointerdown` on the window, before any
 * other handler): the layer closes on that same press, before Base UI reports the overlay's outside press. The returned
 * `keepOpen` is called first in Base UI's `onOpenChange`: for a close with reason `outside-press` whose press began
 * with such a layer open it cancels the close (`eventDetails.cancel()`) and returns true, and the overlay then does not
 * report the change to its caller. Every other change (Escape, the Close button, a press with nothing open above the
 * overlay) is left as it was. The list and the Popover stay non-modal, so the actions beside them keep working (ruling
 * M-44 (3)).
 *
 * A press holds one close at most: `keepOpen` forgets it once read, and it is forgotten when the press ends (after its
 * `click`, or on `pointercancel`) and on a press of any button but the primary one, which makes no click. So a click
 * with no press before it (assistive technology, `element.click()`) is never held by an earlier press (the FP-2b
 * review's L-2). The listeners live only while the overlay's popup is mounted, through `attachPopup` (L-1).
 */
export function useKeepOpenOnInnerLayerOutsidePress<T extends HTMLElement>(
  popupRef: RefObject<T | null>
): InnerLayerOutsidePress<T> {
  const layerOpenAtPress = useRef(false)
  const attachPopup = useCallback(
    (popup: T | null) => {
      popupRef.current = popup
      const win = popup?.ownerDocument.defaultView
      if (!popup || !win) return
      let pressEnd: number | undefined
      const onPointerDown = (event: PointerEvent) => {
        win.clearTimeout(pressEnd)
        layerOpenAtPress.current =
          event.button === 0 && popup.querySelector(OPEN_INNER_LAYER) !== null
      }
      // Runs after every handler of the click (or the cancel) that ends the press.
      const onPressEnd = () => {
        win.clearTimeout(pressEnd)
        pressEnd = win.setTimeout(() => {
          layerOpenAtPress.current = false
        }, 0)
      }
      win.addEventListener("pointerdown", onPointerDown, true)
      win.addEventListener("click", onPressEnd, true)
      win.addEventListener("pointercancel", onPressEnd, true)
      return () => {
        win.removeEventListener("pointerdown", onPointerDown, true)
        win.removeEventListener("click", onPressEnd, true)
        win.removeEventListener("pointercancel", onPressEnd, true)
        win.clearTimeout(pressEnd)
        layerOpenAtPress.current = false
        popupRef.current = null
      }
    },
    [popupRef]
  )
  const keepOpen = useCallback(
    (open: boolean, details: OverlayChangeDetails) => {
      if (open || details.reason !== "outside-press") return false
      const held = layerOpenAtPress.current
      layerOpenAtPress.current = false
      if (!held) return false
      details.cancel()
      return true
    },
    []
  )
  return { attachPopup, keepOpen }
}

/**
 * Dialog and AlertDialog title. Atlas (ui-v4 `.ui-v4-dialog__title`, A22): sans 20 px semibold, tracking -0.01em, line
 * height 1.2 — the theme sets `--sf-dialog-title-font|size|leading|tracking`. Without them (WebAlly glass) the fallbacks
 * are the previous display-face 18 px title, so that theme is unchanged. Each component adds its leading fallback.
 */
export const dialogTitleClass =
  "font-[family-name:var(--sf-dialog-title-font,var(--sf-font-display))] text-[length:var(--sf-dialog-title-size,var(--sf-text-lg))] font-semibold tracking-[var(--sf-dialog-title-tracking,0em)] text-fg"

/** Modal backdrop shared by Dialog, AlertDialog, Sheet and CommandPalette. */
export const backdropClass =
  "fixed inset-0 z-dialog bg-black/40 transition-opacity duration-(--sf-duration-base) ease-(--sf-ease) data-[starting-style]:opacity-0 data-[ending-style]:opacity-0"

/**
 * Centered modal popup frame (geometry and motion; the surface comes from `sf-mat-*`). Geometry is the dialog role:
 * `--sf-radius-dialog` and `--sf-shadow-dialog` (Atlas: ui-v4 dialog content = radius-xl 22 px + shadow-lg; WebAlly
 * glass maps both to its overlay radius and shadow, so it is unchanged).
 */
export const modalFrame =
  "fixed left-1/2 top-1/2 z-dialog w-[min(32rem,calc(100vw-2rem))] max-h-[calc(100dvh-2rem)] -translate-x-1/2 -translate-y-1/2 overflow-auto rounded-dialog border border-border text-fg shadow-dialog outline-none transition-[opacity,scale] duration-(--sf-duration-base) ease-(--sf-ease) data-[starting-style]:scale-95 data-[starting-style]:opacity-0 data-[ending-style]:scale-95 data-[ending-style]:opacity-0"
