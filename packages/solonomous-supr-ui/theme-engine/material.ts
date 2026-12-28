/**
 * The V1 extension on top of the engine's TokenSchema: what the aio2 schema has no field for (materials, control
 * geometry, the --sf-* contract mapping, the WebAlly shell group) plus the block layout of a compiled theme, the
 * contract v2 token list and the contrast pairs every context must pass (CERTIFICATION-WORK-PLAN.md, contract v2).
 */
import type { RampStep, Tokens } from "./engine.ts"

export type RampName = keyof Tokens["color"]["ramps"]
/** A colour: a step of the brand's engine ramps, or a CSS value in any source notation (hex/rgba/oklch/color-mix/var). */
export type Literal = string | { ramp: RampName; step: RampStep }
/**
 * An AA-safe text/UI colour: the first candidate that passes every required pair of this token in the block's
 * context unchanged, else the candidate that needs the smallest OKLCH lightness move (hue kept, chroma only reduced to
 * stay in sRGB). The pairs come from `requiredPairs` (no `against` list to keep in sync). Brand fills are never `aa`.
 */
export interface AaValue {
  aa: Literal[]
  why: string
}
export type Value = Literal | AaValue
export const isAa = (v: unknown): v is AaValue =>
  typeof v === "object" && v !== null && "aa" in v

/** A backdrop filter, authored as fields; compiled to `blur(Npx) saturate(S) brightness(B)` or `none` when blur is 0. */
export interface Filter {
  blur: number
  saturation?: number
  brightness?: number
}

/** One material (contract: --sf-mat-*), authored as separate fields. */
export interface Material {
  /** Surface fill alpha (1 = solid). */
  opacity: number
  /** The surface recipe's backdrop (→ --sf-mat-backdrop). */
  surface: Filter
  /** Role filters (→ --sf-mat-backdrop-{chrome,panel,control,scrim}); scrim = the full-screen modal scrim behind a palette or dialog. */
  roles: { chrome: Filter; panel: Filter; control: Filter; scrim: Filter }
  /** Sheen gradient (→ --sf-mat-sheen) or none. */
  sheen: { angle: number; from: Literal; to: Literal; toStop: number } | "none"
  /** Inset top highlight (→ --sf-mat-highlight `inset 0 Ypx 0 C`) or none (→ `0 0 #0000`, it sits in a shadow list). */
  highlight: { y: number; color: Literal } | "none"
  border: Literal
}

export interface Block {
  /** Selector list as emitted. */
  selector: string
  colorScheme?: "light" | "dark"
  /** --sf-* custom properties (name without the leading `--`). */
  props: Record<string, Value>
  /** WebAlly shell variables, emitted as --wa-<key>. */
  shell?: Record<string, Value>
  /** A block that inherits from the light block may set only some fields. */
  material?: Partial<Omit<Material, "roles">> & {
    roles?: Partial<Material["roles"]>
  }
}

export interface Brand {
  id: string
  label: string
  /** Engine tokens per mode (validated with the aio2 TokenSchema); ramp references resolve against these. */
  core: { light: Tokens; dark: Tokens }
  light: Block
  dark: Block
}

export interface ThemeDefinition {
  id: string
  output: string
  /** Path of the definition module relative to the package (for the GENERATED header). */
  source: string
  header: string
  /** First brand = the default (its blocks carry the shared type/geometry/motion). */
  brands: Brand[]
  /** Contexts the validator and the equivalence check resolve: {theme, brand attribute or none}. */
  contexts: {
    theme: "light" | "dark"
    brand?: string
    label: string
    brandId: string
  }[]
  /**
   * Backdrops the dashboard actually paints behind glass and translucent fills (validation composites the glass fill,
   * and every translucent background token, over each of them). A string is one layer over --sf-bg; an array is a
   * stack of layers, bottom to top, over --sf-bg (e.g. the dotted well: highlight, then dot).
   */
  backdrops?: (ctx: Record<string, string>) => (string | string[])[]
  /**
   * Opt-in: a selector prefix for the density and radius steps (a look that sits over another theme file, e.g.
   * `html[data-brand="solonomous-supr"]`), so they never reach the other file's brands. Omitted: the steps are unscoped, as before.
   */
  scope?: string
  /** Density steps `[data-density=<name>]`: spacing multiplier (--sf-density) and type multiplier. */
  density?: Record<string, { spacing: number; text: number }>
  /**
   * Radius steps `[data-radius=<preset>]` (the original WebAlly customizer's corner-radius presets, RADIUS_PRESETS):
   * the scale step of a preset each literal radius role of this theme takes (CONTRACT_RADIUS_ROLES plus any other
   * literal radius the theme has). Roles that are var() aliases in the theme follow automatically and are not listed.
   */
  radiusRoles?: Record<string, RadiusScaleStep>
  /** Shell variables every context must define (contract for themes with a shell group). */
  requiredShell?: string[]
  /** Theme-specific pairs on top of `requiredPairs` (e.g. the shell's text on its brand fill). */
  extraPairs?: Pair[]
  /** Extra declarations of the opaque-fallback blocks (non-colour switches such as the shell's chrome alpha). */
  opaqueOverrides?: Record<string, string>
  /**
   * What a translucent token is painted over, for its opaque fallback (custom property → backdrop property). Default:
   * the surface (cards, tints, borders). Page-level decoration (orbs, the well's dots and highlight, the shell gutter
   * tone) sits on the page background, so its fallback is composited over --sf-bg and looks the same as with glass.
   */
  fallbackOver?: Record<string, string>
  /**
   * Translucent tokens whose translucency is their function, not a material (a modal scrim dims the page): they keep
   * their alpha under the kill switches (which remove the blur, not the dim) and get no opaque fallback.
   */
  keepTranslucent?: string[]
  /**
   * Named composite backgrounds for contrast pairs: each entry lists stacks of layers (custom property values, bottom
   * to top, painted over --sf-bg); a pair `on` this name is checked against the darkest and lightest stack. E.g. the
   * drawer: any page colour, then the scrim, then the drawer tint.
   */
  layers?: Record<string, (ctx: Record<string, string>) => string[][]>
  /** Raw CSS appended verbatim (body rule). */
  extraCss?: string
}

/** The --sf-* colour keys every context must define (CONTRACT.md "Semantic tokens", contract v2). */
export const CONTRACT_COLOURS = [
  "bg",
  "bg-subtle",
  "surface",
  "surface-2",
  "surface-3",
  "overlay",
  "fg",
  "fg-muted",
  "fg-subtle",
  "border",
  "border-strong",
  "ring",
  "accent",
  "accent-hover",
  "accent-fg",
  "accent-soft",
  "success",
  "warning",
  "danger",
  "info",
  "success-soft",
  "warning-soft",
  "danger-soft",
  "info-soft",
  "chart-1",
  "chart-2",
  "chart-3",
  "chart-4",
  "chart-5",
  "chart-6",
  // contract v2: AA-safe text and UI tokens
  "on-accent",
  "on-accent-hover",
  "accent-text",
  "success-text",
  "warning-text",
  "danger-text",
  "info-text",
  "on-success",
  "on-warning",
  "on-danger",
  "on-info",
  "control-border",
  "track",
  // WS4 Atlas fidelity (T-4, T-5, T-6): decorative divider, chip fill, solid chrome panel
  "border-subtle",
  "chip",
  "panel",
] as const
export const CONTRACT_OTHER = [
  "font-sans",
  "font-display",
  "font-mono",
  "text-xs",
  "text-sm",
  "text-base",
  "text-lg",
  "text-xl",
  "text-2xl",
  "radius-control",
  "radius-surface",
  "radius-overlay",
  "radius-pill",
  "control-h-sm",
  "control-h-md",
  "control-h-lg",
  "density",
  "shadow-1",
  "shadow-2",
  "shadow-3",
  "shadow-overlay",
  "duration-fast",
  "duration-base",
  "duration-slow",
  "ease",
  "mat-opacity",
  "mat-backdrop",
  "mat-backdrop-chrome",
  "mat-backdrop-panel",
  "mat-backdrop-control",
  "mat-backdrop-scrim",
  "mat-sheen",
  "mat-highlight",
  "mat-border",
  // contract v2
  "cta-bg",
  "cta-bg-hover",
  "cta-fg",
  "cta-border",
  "cta-shadow",
  "cta-shadow-hover",
  "z-sticky",
  "z-popover",
  "z-dialog",
  "z-toast",
  // WS4 Atlas fidelity (T-8, T-10, A23): component geometry, type and elevation roles
  "radius-button",
  "radius-nav",
  "radius-card",
  "radius-menu",
  "radius-dialog",
  "control-text",
  "weight-control",
  "button-shadow",
  "field-h-md",
  "shadow-menu",
  "shadow-dialog",
  "text-body",
] as const
/**
 * What a skin may give the plain components, beyond the contract: the brand fill, the selected item, tabs, outlined
 * buttons, surfaces, modals and the info notice. Optional; without them a component is flat. A skin that is layered over
 * another theme's file (a brand selector) states every one of them, so the skin below never shows through: `PLAIN_SKIN`.
 */
export const SKIN_TOKENS = [
  "sf-fill",
  "sf-fill-hover",
  "sf-on-fill",
  "sf-fill-shadow",
  "sf-fill-backdrop",
  "sf-fill-weight",
  "sf-selected-bg",
  "sf-selected-fg",
  "sf-selected-shadow",
  "sf-selected-border",
  "sf-tab-radius",
  "sf-tab-line",
  "sf-tabs-line",
  "sf-tabs-pad",
  "sf-outline-bg",
  "sf-outline-shadow",
  "sf-field-fill",
  "sf-surface-sheen",
  "sf-surface-shadow",
  "sf-dialog-bg",
  "sf-dialog-backdrop",
  "sf-notice-info-bg",
  "sf-notice-info-border",
  "sf-notice-info-title",
  "sf-notice-info-text",
] as const
export type SkinToken = (typeof SKIN_TOKENS)[number]
/** Every skin token unset (`initial` makes a custom property take the component's own fallback). */
export const PLAIN_SKIN = Object.fromEntries(
  SKIN_TOKENS.map((token) => [token, "initial"])
) as Record<SkinToken, string>
/**
 * The shell's brand fill (--wa-gg-*: the module mark, the palette's active row) on a skin's own fill. A skin layered over
 * another theme file spreads it into `shell`; without it the shell keeps the brand colour of the file underneath.
 */
export const OWN_SHELL_FILL: Record<string, string> = {
  "gg-bg": "var(--sf-cta-bg)",
  "gg-bg-strong": "var(--sf-cta-bg-hover)",
  "gg-shadow": "var(--sf-cta-shadow)",
  "gg-shadow-strong": "var(--sf-cta-shadow-hover)",
  "gg-fg": "var(--sf-cta-fg)",
  "gg-tone": "var(--sf-accent)",
  "gg-tone-text": "var(--sf-accent-text)",
}
/**
 * Density steps every theme emits (ui-ux-7 base.ts `density`: compact / comfortable / spacious). Each step scales the
 * spacing unit (--sf-density) and the literal px type and control-height tokens by ui-ux-7's own factors.
 */
export const CONTRACT_DENSITY = ["compact", "comfortable", "spacious"] as const

/**
 * Corner-radius presets of the original WebAlly customizer (solonomous-ultra apps/webally lib/customizer/context.tsx
 * `radiusToScale`, read through apps/reference-webally-dashboard/webally-editor/src/lib/customizer/context.tsx): each
 * preset sets the whole sm…2xl scale; `pill` (999px) is a role and never changes. `glass` is the WebAlly dashboard's
 * default (= the glass theme's own radii); `soft` mirrors ui-v4's :root defaults. Every theme emits
 * `[data-radius='<preset>']` for each preset; no attribute = the theme's own radii.
 */
export const RADIUS_PRESETS = {
  sharp: {
    sm: "2px",
    md: "4px",
    lg: "6px",
    xl: "6px",
    "2xl": "8px",
    pill: "999px",
  },
  soft: {
    sm: "8px",
    md: "12px",
    lg: "16px",
    xl: "22px",
    "2xl": "28px",
    pill: "999px",
  },
  pill: {
    sm: "12px",
    md: "18px",
    lg: "22px",
    xl: "24px",
    "2xl": "28px",
    pill: "999px",
  },
  glass: {
    sm: "8px",
    md: "12px",
    lg: "14px",
    xl: "20px",
    "2xl": "28px",
    pill: "999px",
  },
} as const
export type RadiusScaleStep = keyof (typeof RADIUS_PRESETS)["glass"]
export const CONTRACT_RADIUS = Object.keys(
  RADIUS_PRESETS
) as (keyof typeof RADIUS_PRESETS)[]
/** The literal radius roles every theme maps onto the preset scale (aliases such as radius-card follow them). */
export const CONTRACT_RADIUS_ROLES = [
  "radius-control",
  "radius-surface",
  "radius-overlay",
] as const

/**
 * The material kill switches every context is validated under (contrast and opaque fallbacks): the controlled material
 * comparison, the reduced-transparency attribute and the media query. base.css nulls the --sf-mat-* recipe and makes
 * --sf-overlay solid in each; the compiled theme adds the opaque fallbacks.
 */
export const KILL_SWITCHES: {
  label: string
  flags?: Record<string, string>
  media?: RegExp
}[] = [
  { label: "data-material=flat", flags: { material: "flat" } },
  { label: "data-reduce-transparency", flags: { "reduce-transparency": "" } },
  {
    label: "prefers-reduced-transparency",
    media: /prefers-reduced-transparency/,
  },
]

/**
 * Contrast is computed on the colours a browser paints: 8-bit sRGB per channel after compositing (axe and the pixel
 * probes measure the same). A colour the AA solver derives (moved in OKLCH lightness) must clear the minimum by this
 * margin, so a one-step difference in another engine's OKLCH → sRGB conversion cannot take it below the minimum; a
 * source colour that already passes is kept unchanged.
 */
export const AA_DERIVED_MARGIN = 0.05

/**
 * Chart series distinctness, the Atlas studio's rule (aio2 atlas-ui-1 validators/chart-distinctness.ts,
 * CHART_DELTA_E_MIN): adjacent series --sf-chart-N / --sf-chart-N+1 differ by ΔE_OK (OKLab distance, ui-tokens-core
 * `deltaE_OK`) ≥ 0.08 in every context. The library draws series 1, 2, … side by side by default (charts.tsx).
 */
export const CHART_DELTA_E_MIN = 0.08

/**
 * Where a label can sit on a gradient fill, as a fraction of the gradient line kept clear at each end. A label is
 * inset by the control's padding (≥ 12 px) and half-leading (≥ 8 px at the 32 px control); on the 135° CTA gradient a
 * point (x, y) of a W × H box lies at t = (x + y) / (W + H), so the first glyph pixel is at t ≥ 20 / (W + H) — ≥ 0.05
 * for any label up to ~330 px wide. Gradient backgrounds are sampled at 0.05 and 0.95 (plus interior stops), not at
 * their outermost corner pixels, which no glyph covers (round 2, WP15 R-D).
 */
export const GRADIENT_LABEL_INSET = 0.05

/**
 * A contrast pair: `fg` (a custom property without `--`) on each named background. Background names:
 * a token (`surface`, `accent`, …; translucent tokens are composited over bg, over the surface AND over the darkest
 * and lightest painted backdrop; gradients are checked at every stop), `glass` = the surface at --sf-mat-opacity over
 * the darkest and lightest backdrop (saturated by the material's filter) plus the sheen peak, or `backdrop` = the
 * darkest and lightest painted backdrop itself (text drawn straight on the page decoration). Names starting with `wa-`
 * are shell variables. Every ratio is computed on painted (8-bit sRGB) colours.
 */
export interface Pair {
  fg: string
  on: string[]
  min: number
  why: string
}

const TEXT_ON = [
  "bg",
  "surface",
  "surface-2",
  "overlay",
  "panel",
  "chip",
  "glass",
]
const UI_ON = ["bg", "surface", "surface-2", "overlay", "panel", "glass"]
const STATUS = ["success", "warning", "danger", "info"] as const

/** WCAG 2.2 AA pairs every context must pass (no approved exceptions; owner decision 2026-11-28, option A). */
export function requiredPairs(): Pair[] {
  return [
    ...[
      "sf-fg",
      "sf-fg-muted",
      "sf-fg-subtle",
      "sf-accent-text",
      ...STATUS.map((s) => `sf-${s}-text`),
    ].map((fg) => ({ fg, on: TEXT_ON, min: 4.5, why: "normal text (1.4.3)" })),
    {
      fg: "sf-accent-text",
      on: ["accent-soft"],
      min: 4.5,
      why: "accent text on the accent tint (1.4.3)",
    },
    ...STATUS.map((s) => ({
      fg: `sf-${s}-text`,
      on: [`${s}-soft`],
      min: 4.5,
      why: "status text on its tint (1.4.3)",
    })),
    ...["sf-fg", "sf-fg-muted"].flatMap((fg) =>
      ["accent", ...STATUS].map((s) => ({
        fg,
        on: [`${s}-soft`],
        min: 4.5,
        why: "body text on a tinted callout (1.4.3)",
      }))
    ),
    {
      fg: "sf-on-accent",
      on: ["accent"],
      min: 4.5,
      why: "text on the accent fill (1.4.3)",
    },
    {
      fg: "sf-on-accent-hover",
      on: ["accent-hover"],
      min: 4.5,
      why: "text on the hovered accent fill (1.4.3)",
    },
    {
      fg: "sf-accent-fg",
      on: ["accent"],
      min: 4.5,
      why: "legacy alias of on-accent (1.4.3)",
    },
    ...STATUS.map((s) => ({
      fg: `sf-on-${s}`,
      on: [s],
      min: 4.5,
      why: "text on the solid status fill (1.4.3)",
    })),
    {
      fg: "sf-cta-fg",
      on: ["cta-bg", "cta-bg-hover"],
      min: 4.5,
      why: "CTA label on every stop of the CTA fill (1.4.3)",
    },
    {
      fg: "sf-ring",
      on: UI_ON,
      min: 3,
      why: "focus indicator (1.4.11 / 2.4.13)",
    },
    {
      fg: "sf-control-border",
      on: UI_ON,
      min: 3,
      why: "unchecked control boundary (1.4.11)",
    },
    {
      fg: "sf-track",
      on: UI_ON,
      min: 3,
      why: "switch/slider/progress track (1.4.11)",
    },
  ]
}
