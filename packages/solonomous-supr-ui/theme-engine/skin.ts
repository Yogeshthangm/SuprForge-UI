/**
 * `defineSkin`: a new skin as one file that holds values only (docs: theme-engine/README.md, "A new skin").
 *
 * The skin is a brand, `html[data-brand="<id>"]`, light and dark, loaded after the default theme file
 * (webally-glass.css). So that nothing of that file shows through, a skin states every token the file states: a missing
 * one is refused here by name. What every skin shares is made here: the selectors, the engine token set, the density and
 * corner steps, and the contrast pairs the theme gate checks.
 */
import path from "node:path"

import {
  atlasLightTokens,
  rampFromSource,
  toOklch,
  type Tokens,
} from "./engine.ts"
import {
  isAa,
  type AaValue,
  type Block,
  type Literal,
  type Material,
  type RadiusScaleStep,
  type ThemeDefinition,
  type Value,
} from "./material.ts"
import { weballyGlass } from "./definitions/webally-glass.ts"

export interface SkinMode {
  /** `--sf-*` tokens, written without the leading `--`. */
  props: Record<string, Value>
  /** `--wa-*` tokens of the dashboard frame, written without `--wa-`. */
  shell: Record<string, Value>
  material: Material
}
export interface Skin {
  /** Lower case with dashes. Also the `data-brand` value and the name of the compiled file. */
  id: string
  label: string
  light: SkinMode
  /** Dark states only what differs, and at least every colour (the same names as the default theme's dark block). */
  dark: Omit<SkinMode, "material"> & { material?: Block["material"] }
  /** Which step of the corner presets (sharp, soft, pill, glass) each radius takes. */
  radiusRoles?: Record<string, RadiusScaleStep>
}

/**
 * A colour for text or a thin line. The build keeps the first candidate that is readable on every ground it is used on;
 * if none is, it moves the lightness of the nearest one just far enough.
 */
export const readable = (...candidates: Literal[]): AaValue => ({
  aa: candidates,
  why: "the skin's colour, readable on every ground it is used on",
})

const base = weballyGlass.brands[0]!

function complete(id: string, mode: "light" | "dark", skin: Skin) {
  const missing = [
    ...Object.keys(base[mode].props).filter((k) => !(k in skin[mode].props)),
    ...Object.keys(base[mode].shell ?? {})
      .filter((k) => !(k in skin[mode].shell))
      .map((k) => `wa-${k}`),
  ]
  if (missing.length)
    throw new Error(`skin ${id}, ${mode}: missing ${missing.join(", ")}`)
}

const COLOUR = /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3})\b|rgba?\([^)]*\)/gi
const oklchIn = (s: string) => s.replace(COLOUR, (c) => toOklch(c))

/** The engine's own token set (schema check), laid out from the skin's colours. */
function core(
  id: string,
  mode: "light" | "dark",
  props: Record<string, Value>
): Tokens {
  const p = (k: string): string => {
    const v = props[k]
    const first = isAa(v) ? v.aa[0] : v
    if (typeof first !== "string")
      throw new Error(`skin ${id}, ${mode}: ${k} must be a written value`)
    return first
  }
  type Anchors = Record<string, readonly [string, string]>
  const ramp = (anchors: Anchors) => rampFromSource(anchors as never).ramp
  const a = (k: string) => {
    if (p(k).includes("var("))
      throw new Error(`skin ${id}, ${mode}: ${k} must be a colour, not var()`)
    return [p(k), k] as const
  }
  const one = (k: string) => ramp({ [mode === "light" ? 600 : 400]: a(k) })
  const light = mode === "light"
  const accent = one("sf-accent")
  return {
    meta: {
      name: id,
      version: "0.0.0",
      supportedModes: ["light", "dark"],
      description: `${id} ${mode}`,
    },
    color: {
      ramps: {
        primary: accent,
        accent,
        secondary: one("sf-chart-3"),
        neutral: ramp(
          light
            ? { 50: a("sf-surface"), 100: a("sf-bg") }
            : { 900: a("sf-surface"), 950: a("sf-bg") }
        ),
        ink: ramp(
          light
            ? { 900: a("sf-fg"), 600: a("sf-fg-muted"), 500: a("sf-fg-subtle") }
            : { 50: a("sf-fg"), 300: a("sf-fg-muted"), 400: a("sf-fg-subtle") }
        ),
        success: one("sf-success"),
        warning: one("sf-warning"),
        danger: one("sf-danger"),
        info: one("sf-info"),
      },
    },
    typography: {
      fontFamily: { sans: p("sf-font-sans"), mono: p("sf-font-mono") },
      fontSize: Object.fromEntries(
        Object.keys(props)
          .filter((k) => k.startsWith("sf-text-"))
          .map((k) => [k.slice(8), p(k)])
      ),
      fontWeight: { regular: 400, medium: 500, semibold: 600, bold: 700 },
      lineHeight: { normal: 1.5 },
    },
    spacing: atlasLightTokens.spacing,
    radius: {
      control: p("sf-radius-control"),
      surface: p("sf-radius-surface"),
      overlay: p("sf-radius-overlay"),
      pill: p("sf-radius-pill"),
    },
    shadow: {
      sm: oklchIn(p("sf-shadow-1")),
      md: oklchIn(p("sf-shadow-2")),
      lg: oklchIn(p("sf-shadow-3")),
      xl: oklchIn(p("sf-shadow-overlay")),
    },
    motion: {
      duration: {
        fast: p("sf-duration-fast"),
        base: p("sf-duration-base"),
        slow: p("sf-duration-slow"),
      },
      easing: { out: p("sf-ease") },
    },
    zIndex: atlasLightTokens.zIndex,
    density: atlasLightTokens.density,
  }
}

export function defineSkin(skin: Skin): ThemeDefinition {
  const { id, label } = skin
  if (!/^[a-z][a-z0-9-]*$/.test(id))
    throw new Error(`skin id "${id}": lower case letters, digits and dashes`)
  complete(id, "light", skin)
  complete(id, "dark", skin)
  const at = `html[data-brand="${id}"]`
  return {
    id,
    output: `${id}.css`,
    source: path.join(import.meta.dirname, "definitions", `${id}.ts`),
    header: `${label}. Scoped to ${at}; load it after the default theme file.`,
    scope: at,
    contexts: (["light", "dark"] as const).map((theme) => ({
      theme,
      brand: id,
      label: `${id} ${theme}`,
      brandId: id,
    })),
    brands: [
      {
        id,
        label,
        core: {
          light: core(id, "light", skin.light.props),
          dark: core(id, "dark", { ...skin.light.props, ...skin.dark.props }),
        },
        light: {
          selector: `${at},\n${at}[data-theme="light"]`,
          colorScheme: "light",
          ...skin.light,
        },
        dark: {
          selector: `${at}[data-theme="dark"]`,
          colorScheme: "dark",
          ...skin.dark,
        },
      },
    ],
    density: weballyGlass.density!,
    radiusRoles: { ...weballyGlass.radiusRoles!, ...skin.radiusRoles },
    requiredShell: weballyGlass.requiredShell!,
    backdrops: weballyGlass.backdrops!,
    layers: weballyGlass.layers!,
    keepTranslucent: weballyGlass.keepTranslucent!,
    extraPairs: weballyGlass.extraPairs!,
    opaqueOverrides: weballyGlass.opaqueOverrides!,
    fallbackOver: weballyGlass.fallbackOver!,
  }
}
