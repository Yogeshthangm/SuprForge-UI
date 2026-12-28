"use client"

import { Autocomplete } from "@base-ui/react/autocomplete"
import { Dialog as BaseDialog } from "@base-ui/react/dialog"
import { Search } from "lucide-react"
import {
  useId,
  useMemo,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from "react"

import { cn } from "../lib/cn"
import { materialClass, type Material } from "../lib/material"
import { SEL_CTA_HIGHLIGHTED } from "../lib/selected-cta"
import { backdropClass, popupItemClass } from "./overlay-shared"

export interface Command {
  id: string
  label: string
  /** Second line under the label (e.g. the section a destination belongs to). Matched by the filter. */
  description?: string
  group?: string
  shortcut?: string
  icon?: ReactNode
  keywords?: string[]
  /**
   * The command points at the page already shown, so running it does nothing there: drawn as `aria-current="page"` on
   * its option (1.2.0, master ruling M-46, review L-5). It is still offered, highlighted and run.
   */
  current?: boolean
  onRun: () => void
}

/**
 * Extra classes per part (`classNames`), appended after the palette's own. Slot names are the ones WP14's WebAlly
 * composition (`apps/benchmark-atlas-glass/src/shell/palette.tsx`) passes; keep them stable.
 */
export interface CommandPaletteClassNames {
  backdrop?: string
  popup?: string
  inputGroup?: string
  input?: string
  list?: string
  groupLabel?: string
  item?: string
  itemLabel?: string
  itemDescription?: string
  itemShortcut?: string
  empty?: string
}

export interface CommandPaletteProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  commands: Command[]
  placeholder?: string
  /**
   * Panel material. Default `solid`. A translucent material (`frosted`, `glass`, `floating`) puts a backdrop filter on
   * the popup itself; on the WebAlly glass home that filter alone cost ~55 ms of GPU work before the first frame of a
   * first open (measured 2026-11-28, certification round 2, WP04). For a glass look use `backdrop="blur"` with the
   * solid panel: the original WebAlly palette is exactly that, an opaque panel over a dimmed, blurred page.
   */
  material?: Material
  /**
   * What covers the page behind the panel. `dim` (default): the shared modal backdrop. `blur`: a 50 % dim plus the
   * theme's scrim blur role variable `--sf-mat-backdrop-scrim` (WebAlly glass: `blur(6px)`); `none` when the theme does
   * not set it, and under the material kill switch and reduced transparency, like every `--sf-mat-backdrop*` variable.
   */
  backdrop?: "dim" | "blur"
  /** Panel width, a CSS length (clamped to the viewport minus 2rem). Default `40rem`; the original WebAlly: `600px`. */
  width?: string
  /** Distance of the panel from the top of the viewport. Default `12vh`; the original WebAlly: `20vh`. */
  top?: string
  /** Maximum panel height. Default `min(36rem, calc(100dvh - 6rem))`; the original WebAlly: `min(60vh, 520px)`. */
  maxHeight?: string
  /**
   * Panel corner radius, a CSS length (set as `--sf-palette-radius`). Default: the theme's overlay radius, which follows
   * the radius setting; pass a length to keep it fixed (the original WebAlly: `14px`).
   */
  radius?: string
  /**
   * `fluid` (default): the large search text, the eyebrow and the empty state are in rem and spacing steps, so they follow
   * the root font size. `fixed`: 15 px search text (`searchSize="lg"`), 11 px eyebrow, and an empty state of 16 / 20 px
   * padding with 14 px text, as the original WebAlly measured.
   */
  sizing?: "fluid" | "fixed"
  /** Search field: `md` (default, 48 px field, small text) or `lg` (15 px text, 12 × 16 px padding, the original WebAlly). */
  searchSize?: "md" | "lg"
  /**
   * `inset` (default): rounded rows inside a padded list. `flush`: full-width square rows, 8 × 16 px (the original WebAlly).
   * `fit`: rows as wide as their content, 8 × 16 px padding, no min height, no gap (the caller sets `gap-*`); their radius
   * and text size read the optional `--sf-palette-row-radius` and `--sf-palette-row-text`; the list keeps only its vertical padding.
   */
  rows?: "inset" | "flush" | "fit"
  /** `plain` (default) group labels, or `eyebrow`: 11 px, semibold, uppercase, 0.06em tracking (the original WebAlly). */
  groupLabel?: "plain" | "eyebrow"
  /**
   * Active row fill: `soft` (default, accent-soft), `accent` (accent fill, on-accent text) or `cta` (the CTA fill, shadow
   * and text colour; the description, shortcut and icon take the CTA text colour too).
   */
  highlight?: "soft" | "accent" | "cta"
  /** Keep a 20 px icon column on rows without an icon so labels line up (the original WebAlly). */
  reserveIconSpace?: boolean
  /**
   * Extra classes per part, appended after the palette's own. The library has no class merging: a class for a property
   * the palette already sets on that part needs Tailwind's `!` (tokens, never raw colours). The props above cover the
   * original WebAlly geometry without overrides.
   */
  classNames?: CommandPaletteClassNames
  /** Accessible name of the dialog. */
  title?: string
  /** Text shown when nothing matches. */
  emptyMessage?: string
}

interface CommandGroup {
  value: string
  items: Command[]
}

/** One lower-cased search key per command: label, description, group and keywords joined by a newline (no query can contain one). */
function searchKey(command: Command): string {
  return [
    command.label,
    command.description,
    command.group,
    ...(command.keywords ?? []),
  ]
    .filter(Boolean)
    .join("\n")
    .toLowerCase()
}

/** The shared row recipe without the classes a palette option replaces (the library keeps class lists conflict-free). */
function rowBase(drop: RegExp): string {
  return popupItemClass
    .split(/\s+/)
    .filter((c) => c && !drop.test(c))
    .join(" ")
}

const ROW = {
  fit: rowBase(/^(gap-|min-h-|w-full$|rounded-|px-|py-|text-sm$)/),
  fitAccent: rowBase(
    /^(gap-|min-h-|w-full$|rounded-|px-|py-|text-sm$|data-\[highlighted\]:(bg|text)-)/
  ),
  inset: rowBase(/^gap-/),
  flush: rowBase(/^(gap-|min-h-|rounded-|px-|py-)/),
  insetAccent: rowBase(/^(gap-|data-\[highlighted\]:(bg|text)-)/),
  flushAccent: rowBase(
    /^(gap-|min-h-|rounded-|px-|py-|data-\[highlighted\]:(bg|text)-)/
  ),
}

const TABBABLE = "a[href], button, input, select, textarea, [tabindex]"

/**
 * Synchronous modal Tab wrap (APG dialog pattern) on the popup's keydown: Tab on the last tabbable moves to the first,
 * Shift+Tab on the first (or on the popup) to the last. Base UI 1.9 wraps through aria-hidden focus guards placed
 * outside the popup and refocuses on the next animation frame, so for one frame focus sat outside the dialog (measured
 * on the palette: 7 of 14 Tab and 6 of 14 Shift+Tab presses on the glass home). Same approach as WP03's
 * `containModalTab` in overlay-shared.ts (round 2); the palette can import that once both are merged.
 */
function containTab(event: KeyboardEvent<HTMLElement>): void {
  if (
    event.key !== "Tab" ||
    event.defaultPrevented ||
    event.altKey ||
    event.ctrlKey ||
    event.metaKey
  )
    return
  const root = event.currentTarget
  if (!(event.target instanceof Node) || !root.contains(event.target)) return
  const items = Array.from(root.querySelectorAll<HTMLElement>(TABBABLE)).filter(
    (el) =>
      el.tabIndex >= 0 &&
      !el.hasAttribute("data-base-ui-focus-guard") &&
      !el.matches(":disabled") &&
      !el.closest("[hidden],[inert]")
  )
  const first = items[0]
  const last = items[items.length - 1]
  if (!first || !last) return
  const active = root.ownerDocument.activeElement
  if (event.shiftKey ? active === first || active === root : active === last) {
    event.preventDefault()
    ;(event.shiftKey ? last : first).focus()
  }
}

/** The popup's class list; `radius` swaps its overlay radius for the token (one class replaced, none added). */
const POPUP_CLASS =
  "z-dialog rounded-overlay text-fg shadow-overlay fixed top-[var(--sf-palette-top,12vh)] left-1/2 flex max-h-[var(--sf-palette-max-h,min(36rem,calc(100dvh-6rem)))] w-[min(var(--sf-palette-w,40rem),calc(100vw-2rem))] -translate-x-1/2 flex-col overflow-hidden border border-border transition-[opacity,scale] duration-(--sf-duration-fast) ease-(--sf-ease) outline-none data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0"
const POPUP_CLASS_RADIUS = POPUP_CLASS.replace(
  "rounded-overlay",
  "rounded-[var(--sf-palette-radius)]"
)
/** The fit row's own size classes: content width, token radius and text size. */
const FIT_ROW =
  "w-fit max-w-full min-h-0 px-4 py-2 rounded-[var(--sf-palette-row-radius,var(--sf-radius-control))] text-[length:var(--sf-palette-row-text,var(--sf-text-sm))]"
/** The cta highlight: SEL-CTA on the highlighted row, and its icon takes the CTA text colour. */
const CTA_HIGHLIGHT = `${SEL_CTA_HIGHLIGHTED} data-[highlighted]:[&_svg]:text-(color:--sf-cta-fg)`

const backdropBlurClass =
  "fixed inset-0 z-dialog bg-black/50 [-webkit-backdrop-filter:var(--sf-mat-backdrop-scrim,none)] [backdrop-filter:var(--sf-mat-backdrop-scrim,none)] transition-opacity duration-(--sf-duration-base) ease-(--sf-ease) data-[starting-style]:opacity-0 data-[ending-style]:opacity-0"

/**
 * Command palette on direct Base UI: a modal Dialog (focus trap, Escape, focus return to the opener) holding a Base UI
 * Autocomplete rendered inline (`open inline`, Base UI's documented command-palette composition).
 *
 * Keyboard and ARIA follow the WAI-ARIA APG combobox pattern with a listbox popup, using aria-activedescendant (not a
 * roving tabindex): DOM focus stays in the input (`role="combobox"`, `aria-autocomplete="list"`,
 * `aria-expanded="true"`, `aria-controls` → the `role="listbox"`); the active option is the one the input's
 * `aria-activedescendant` references, and it is the only option with `aria-selected="true"` (APG: aria-selected=true on
 * the option referenced by aria-activedescendant; Base UI's Autocomplete has no selection state, so the palette sets it
 * from the highlight). Groups are `role="group"` labelled by their visible label. The first match is always active;
 * Down/Up move it (wrapping at the ends), Enter runs it, Escape closes and returns focus to the opener, typing filters
 * (label, description, group and keywords; keys are lower-cased once per command list). Query and highlight reset when
 * it closes. Tab / Shift+Tab cycle between the input and the visually hidden Close button without leaving the dialog.
 */
export function CommandPalette({
  open,
  onOpenChange,
  commands,
  placeholder = "Type a command or search…",
  material = "solid",
  backdrop = "dim",
  width,
  top,
  maxHeight,
  radius,
  sizing = "fluid",
  searchSize = "md",
  rows = "inset",
  groupLabel = "plain",
  highlight = "soft",
  reserveIconSpace = false,
  classNames = {},
  title = "Command palette",
  emptyMessage = "No results",
}: CommandPaletteProps) {
  const hintId = useId()
  const { groups, keys } = useMemo(() => {
    const out: CommandGroup[] = []
    const byName = new Map<string, CommandGroup>()
    const keyOf = new Map<Command, string>()
    for (const command of commands) {
      keyOf.set(command, searchKey(command))
      const name = command.group ?? ""
      let group = byName.get(name)
      if (!group) {
        group = { value: name, items: [] }
        byName.set(name, group)
        out.push(group)
      }
      group.items.push(command)
    }
    return { groups: out, keys: keyOf }
  }, [commands])

  function run(command: Command) {
    onOpenChange(false)
    command.onRun()
  }

  const flush = rows === "flush"
  const fit = rows === "fit"
  const accent = highlight === "accent"
  const cta = highlight === "cta"
  const fixed = sizing === "fixed"
  const geometry = {
    ...(radius ? { "--sf-palette-radius": radius } : {}),
    ...(width ? { "--sf-palette-w": width } : {}),
    ...(top ? { "--sf-palette-top": top } : {}),
    ...(maxHeight ? { "--sf-palette-max-h": maxHeight } : {}),
  } as CSSProperties
  const rowClass = cn(
    fit
      ? "group/item [&_svg]:text-fg-muted"
      : "group/item [&_svg]:text-fg-muted gap-3",
    fit
      ? accent || cta
        ? ROW.fitAccent
        : ROW.fit
      : flush
        ? accent || cta
          ? ROW.flushAccent
          : ROW.flush
        : accent || cta
          ? ROW.insetAccent
          : ROW.inset,
    fit && FIT_ROW,
    flush && "rounded-none px-4 py-2",
    accent &&
      "data-[highlighted]:text-on-fill data-[highlighted]:[&_svg]:text-on-fill data-[highlighted]:bg-fill",
    cta && CTA_HIGHLIGHT,
    classNames.item
  )
  const onAccent = accent
    ? "group-data-[highlighted]/item:text-on-fill"
    : cta && "group-data-[highlighted]/item:text-(color:--sf-cta-fg)"

  return (
    <BaseDialog.Root
      open={open}
      onOpenChange={(next: boolean) => onOpenChange(next)}
    >
      <BaseDialog.Portal>
        <BaseDialog.Backdrop
          data-backdrop={backdrop}
          className={cn(
            backdrop === "blur" ? backdropBlurClass : backdropClass,
            classNames.backdrop
          )}
        />
        <BaseDialog.Popup
          aria-label={title}
          aria-modal="true"
          style={geometry}
          onKeyDown={containTab}
          className={cn(
            radius ? POPUP_CLASS_RADIUS : POPUP_CLASS,
            materialClass(material),
            classNames.popup
          )}
        >
          <BaseDialog.Title className="sr-only">{title}</BaseDialog.Title>
          <Autocomplete.Root
            open={open}
            inline
            items={groups}
            autoHighlight="always"
            keepHighlight
            filter={(item: Command, query: string) => {
              const q = query.trim().toLowerCase()
              return !q || (keys.get(item) ?? searchKey(item)).includes(q)
            }}
            itemToStringValue={(item: Command) => item.label}
          >
            <Autocomplete.InputGroup
              className={cn(
                "flex items-center border-b border-border px-4",
                searchSize === "lg" ? "gap-3 py-3" : "gap-2",
                classNames.inputGroup
              )}
            >
              <Search aria-hidden className="text-fg-subtle size-4 shrink-0" />
              <Autocomplete.Input
                aria-label={title}
                aria-describedby={hintId}
                placeholder={placeholder}
                spellCheck={false}
                className={cn(
                  "text-fg placeholder:text-fg-subtle w-full bg-transparent outline-none",
                  searchSize === "lg"
                    ? fixed
                      ? "text-[15px]"
                      : "text-[0.9375rem]"
                    : "h-12 text-sm",
                  classNames.input
                )}
              />
            </Autocomplete.InputGroup>
            <span id={hintId} className="sr-only">
              Use the arrow keys to choose a command and Enter to run it.
            </span>
            <BaseDialog.Close className="sr-only">
              Close {title.toLowerCase()}
            </BaseDialog.Close>
            <div
              className={cn(
                "min-h-0 flex-1 overflow-y-auto overscroll-contain",
                flush || fit ? "py-2" : "p-2",
                classNames.list
              )}
            >
              <Autocomplete.Empty
                className={cn(
                  fixed
                    ? "text-fg-muted px-4 py-5 text-center text-[14px] empty:hidden"
                    : "text-fg-muted px-3 py-6 text-center text-sm empty:hidden",
                  classNames.empty
                )}
              >
                {emptyMessage}
              </Autocomplete.Empty>
              <Autocomplete.List aria-label="Commands">
                {(group: CommandGroup) => (
                  <Autocomplete.Group
                    key={group.value || "_"}
                    items={group.items}
                    className="not-last:mb-1"
                  >
                    {group.value ? (
                      <Autocomplete.GroupLabel
                        className={cn(
                          "text-fg-subtle pt-2 pb-1",
                          flush || fit ? "px-4" : "px-2",
                          groupLabel === "eyebrow"
                            ? fixed
                              ? "text-[11px] font-semibold tracking-[0.06em] uppercase"
                              : "text-[0.6875rem] font-semibold tracking-[0.06em] uppercase"
                            : "text-xs font-medium",
                          classNames.groupLabel
                        )}
                      >
                        {group.value}
                      </Autocomplete.GroupLabel>
                    ) : null}
                    <Autocomplete.Collection>
                      {(command: Command) => (
                        <Autocomplete.Item
                          key={command.id}
                          value={command}
                          onClick={() => run(command)}
                          // APG: the option referenced by aria-activedescendant carries aria-selected="true".
                          render={(props, state) => (
                            <div
                              {...props}
                              aria-selected={state.highlighted}
                              {...(command.current
                                ? { "aria-current": "page" as const }
                                : {})}
                            />
                          )}
                          className={rowClass}
                        >
                          {reserveIconSpace ? (
                            <span
                              aria-hidden
                              className="inline-flex size-5 shrink-0 items-center justify-center"
                            >
                              {command.icon}
                            </span>
                          ) : (
                            command.icon
                          )}
                          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                            <span
                              className={cn(
                                "truncate",
                                command.description && "font-medium",
                                classNames.itemLabel
                              )}
                            >
                              {command.label}
                            </span>
                            {command.description ? (
                              <span
                                className={cn(
                                  "text-fg-muted truncate",
                                  fixed
                                    ? "text-[12px] leading-[18px]"
                                    : "text-xs",
                                  onAccent,
                                  classNames.itemDescription
                                )}
                              >
                                {command.description}
                              </span>
                            ) : null}
                          </span>
                          {command.shortcut ? (
                            <kbd
                              className={cn(
                                "text-fg-subtle font-mono text-xs tracking-widest",
                                onAccent,
                                classNames.itemShortcut
                              )}
                            >
                              {command.shortcut}
                            </kbd>
                          ) : null}
                        </Autocomplete.Item>
                      )}
                    </Autocomplete.Collection>
                  </Autocomplete.Group>
                )}
              </Autocomplete.List>
            </div>
          </Autocomplete.Root>
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  )
}
