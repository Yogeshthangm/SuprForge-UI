"use client"

import { useRender } from "@base-ui/react/use-render"
import {
  cloneElement,
  isValidElement,
  type ButtonHTMLAttributes,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from "react"

import { cn } from "../lib/cn"
import { Spinner } from "./spinner"

import {
  ICON_BUTTON_SIZE,
  buttonClass,
  buttonClassWithRadius,
  type ButtonLayout,
  type ButtonPadding,
  type ButtonShape,
  type ButtonSize,
  type ButtonTone,
  type ButtonVariant,
} from "./button-class"
export type {
  ButtonLayout,
  ButtonPadding,
  ButtonShape,
  ButtonSize,
  ButtonTone,
  ButtonVariant,
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  /** Without a size the chip, segment, nav and link variants use their own geometry; every other variant is `md`. */
  size?: ButtonSize
  shape?: ButtonShape
  /**
   * `row`: a list row rendered as a button or link (block flex, full width, normal leading, start-aligned, wraps).
   * `bare`: the aio2 list row (full-width inline-flex, no height, padding, radius or hover fill, 16 px gap, centred,
   * dims to 80 % on hover). Default `inline`.
   */
  layout?: ButtonLayout
  /** `link` variant colour: `accent` (default) or `muted` grey. Other variants ignore it. */
  tone?: ButtonTone
  /** `wide`: the md size with 20 px side padding (ui-v1's default pill button `h-10 px-5`). Other sizes ignore it. */
  padding?: ButtonPadding
  /** `cta` only: no border (a 1 px `ButtonText` border in forced colours). */
  borderless?: boolean
  /** Drops `shrink-0` so a long label can shrink and ellipsize. */
  shrink?: boolean
  /** `cta`: selected (`data-active`, `aria-pressed`, `aria-current=page`) takes the CTA fill. */
  selected?: "cta"
  /** `chip` only: the pressed state. When defined it sets `aria-pressed` and gives the pressed chip the accent-soft look; undefined = unchanged. */
  pressed?: boolean
  /** A trailing icon after the label; it nudges 2 px right on hover (`motion-safe:` only). Hidden from assistive technology. */
  iconEnd?: ReactNode
  /** Full width (`w-full`) of the inline layout; rows and bare rows are already full width. */
  fullWidth?: boolean
  loading?: boolean
  /** Render another element as the button (a link, `next/link`): `<Button render={<a href="/x" />}>`. Base UI `useRender`. */
  render?: useRender.RenderProp
  ref?: Ref<HTMLButtonElement>
}

/** The library's one button. Overlays, tables and AI components render it (directly or as a Base UI `render`). */
export function Button({
  variant = "primary",
  size,
  shape,
  layout,
  tone,
  padding,
  borderless,
  shrink,
  selected,
  pressed,
  iconEnd,
  fullWidth,
  loading = false,
  className,
  children,
  disabled,
  type = "button",
  render,
  ref,
  ...props
}: ButtonProps) {
  const inactive = Boolean(disabled || loading)
  // A rendered link is not a button: no `type` or `disabled`; an inactive one is `aria-disabled` (the base styles dim it).
  const native = render === undefined
  // An inactive rendered link must not navigate or run any click handler (the caller's, the render element's own, or an
  // ancestor's): out of the tab order, and the click is swallowed.
  const blocked = !native && inactive
  const swallow = (event: MouseEvent) => {
    event.preventDefault()
    event.stopPropagation()
  }
  const target =
    blocked && isValidElement<{ onClick?: unknown }>(render)
      ? cloneElement(render, { onClick: undefined })
      : render
  return useRender({
    render: target,
    ref,
    defaultTagName: "button",
    props: {
      "data-slot": "button",
      "data-variant": variant,
      type: native ? type : undefined,
      disabled: native ? inactive : undefined,
      "aria-disabled": !native && inactive ? true : undefined,
      "aria-busy": loading || undefined,
      "aria-pressed":
        variant === "chip" && typeof pressed === "boolean"
          ? pressed
          : undefined,
      className: buttonClass(
        variant,
        size,
        cn(
          iconEnd ? "group/button" : undefined,
          fullWidth && (layout === undefined || layout === "inline")
            ? "w-full"
            : undefined,
          className
        ),
        shape,
        {
        layout,
        tone,
        padding,
        borderless,
        shrink,
        selected,
        pressed,
      }
      ),
      ...props,
      ...(blocked ? { tabIndex: -1, onClick: swallow } : null),
      children: (
        <>
          {loading ? <Spinner size="sm" label="Working" /> : null}
          {children}
          {iconEnd ? (
            <span
              aria-hidden="true"
              data-slot="button-icon-end"
              className="inline-flex shrink-0 transition-transform duration-(--sf-duration-fast) ease-sf motion-safe:group-hover/button:translate-x-0.5"
            >
              {iconEnd}
            </span>
          ) : null}
        </>
      ),
    },
  })
}

export interface IconButtonProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "children"
> {
  /** Accessible name (also the tooltip text callers usually show). */
  label: string
  variant?: ButtonVariant
  size?: ButtonSize
  /**
   * `square` = the theme's control radius (a rounded square in every theme); `pill` = round (send/stop in the composer);
   * `nav` = the rail-item radius: the optional `--sf-radius-rail-item` (P4b-2; SuprWorks 12 px, aio2 `rounded-xl`), else
   * the theme's nav radius.
   */
  shape?: "square" | "pill" | "nav"
  /** `cta`: selected (`data-active`, `aria-pressed`, `aria-current=page`) takes the CTA fill. */
  selected?: "cta"
  /** Render another element as the button (a link, `next/link`): `<IconButton render={<Link href="/x" />}>`. Base UI `useRender`. */
  render?: useRender.RenderProp
  children: ReactNode
  ref?: Ref<HTMLButtonElement>
}

const ICON_SHAPE = {
  square: "rounded-control",
  pill: "rounded-pill",
  nav: "rounded-[var(--sf-radius-rail-item,var(--sf-radius-nav))]",
} as const

export function IconButton(props: IconButtonProps) {
  return useIconButton(props, NO_GEOMETRY)
}

/**
 * Pack compositions only (not in the barrels or CONTRACT.md): an icon button's geometry when it is a token instead of a
 * shape or a size step (P5). `radius` replaces the shape's radius class; `box` replaces the size's box class
 * (`ICON_BUTTON_SIZE`), and the size's own height class is dropped with it, so the token sizes both sides (the size still
 * gives the font size). Each token's fallback must be the class it replaces, so a theme without it renders as before.
 */
export interface IconButtonGeometry {
  radius?: string
  box?: string
}
const NO_GEOMETRY: IconButtonGeometry = {}

/**
 * Pack compositions only: the previous / next buttons of the pagers (DataTable pagination, ListPagination). P5 R7: their
 * radius is the optional --sf-radius-pager, fallback the control radius (shape `square`, as before); SuprWorks sets the
 * pill (ui-v1's outline `rounded-full` pager buttons).
 */
export const PAGER_GEOMETRY: IconButtonGeometry = {
  radius: "rounded-[var(--sf-radius-pager,var(--sf-radius-control))]",
}

/**
 * Pack compositions only (not in the barrels or CONTRACT.md): IconButton with a token geometry, e.g. the pagers'
 * previous / next (--sf-radius-pager) and the Dialog Close (--sf-dialog-close-size, --sf-radius-dialog-close).
 */
export function TokenIconButton({
  geometry,
  ...props
}: Omit<IconButtonProps, "shape"> & { geometry: IconButtonGeometry }) {
  return useIconButton(props, geometry)
}

function useIconButton(
  {
    label,
    variant = "ghost",
    size = "md",
    shape = "square",
    selected,
    className,
    children,
    type = "button",
    disabled,
    render,
    ref,
    ...props
  }: IconButtonProps,
  geometry: IconButtonGeometry
) {
  // Same contract as Button: a rendered link is not a button (no `type` / `disabled`); an inactive one is aria-disabled.
  const native = render === undefined
  const inactive = Boolean(disabled)
  const blocked = !native && inactive
  const swallow = (event: MouseEvent) => {
    event.preventDefault()
    event.stopPropagation()
  }
  const target =
    blocked && isValidElement<{ onClick?: unknown }>(render)
      ? cloneElement(render, { onClick: undefined })
      : render
  return useRender({
    render: target,
    ref,
    defaultTagName: "button",
    props: {
      "data-slot": "icon-button",
      "data-variant": variant,
      type: native ? type : undefined,
      disabled: native ? inactive || undefined : undefined,
      "aria-disabled": blocked ? true : undefined,
      "aria-label": label,
      className: buttonClassWithRadius(
        variant,
        size,
        geometry.radius ?? ICON_SHAPE[shape],
        cn("px-0", geometry.box ?? ICON_BUTTON_SIZE[size], className),
        geometry.box ? "box" : true,
        { selected }
      ),
      ...props,
      ...(blocked ? { tabIndex: -1, onClick: swallow } : null),
      children,
    },
  })
}
