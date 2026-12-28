/**
 * WebAlly glass — the ONE authoritative definition of the glass theme, authored from the solonomous-ultra sources
 * copied to theme-engine/inputs/ultra-ui-v4-skin/src/skin/ (branch feat/os-glass-m10a-brand @ b54c4bfee):
 *   GS = glass-skin.css   html[data-skin="solo-glass"][data-theme=light|dark] (--bg, --bg-elev-*, --fg*, --accent*,
 *        --danger*, --shadow-*, --glass*, --status-ok; --se-* and --db-* remaps; the floating/chrome rules)
 *   GP = glass-palette.css  --d7-* (light/dark), --gg-* (the glassy green, light/dark) and the webally.ai brand block
 *        html[data-brand="webally-ai"] (PALETTE.md values), B-M10a orange-everywhere section.
 * Each value names its source token. Values the two files do not state are marked "V1": type scale, control heights,
 * ease (neon-shell.css @ b7a19b282 / ui-v4 tokens, carried over from the hand port), the surface sheen, and the
 * dashboard orbs (app decoration). The hand-ported file is kept only as a comparison fixture
 * (theme-engine/fixtures/hand-ported/webally-glass.css); nothing here reads it.
 *
 * Contract v2 (owner decision 2026-11-28, option A): brand fills stay exactly as the source has them (#ff3c00,
 * #e63600, #0D9488, #0F766E, the --gg-bg gradients, the status fills); text and UI tokens are `aa` values — the source's
 * own text colour when it passes every required pair, else that colour moved only in OKLCH lightness, as little as
 * needed (see theme-engine/reports/validation-report.json → derivations).
 *
 * Engine tokens per brand × mode: the aio2 TokenSchema needs nine 11-step OKLCH ramps; they are laid out with
 * @bench/skins `rampFromSource` from the brand's own source colours. Spacing is Atlas's (structural; not emitted).
 */
import {
  atlasLightTokens,
  rampFromSource,
  toOklch,
  type Tokens,
} from "../engine.ts"
import {
  isAa,
  type AaValue,
  type Block,
  type Brand,
  type Literal,
  type SkinToken,
  type ThemeDefinition,
  type Value,
} from "../material.ts"

const aa = (why: string, ...candidates: Literal[]): AaValue => ({
  aa: candidates,
  why,
})
const Z = atlasLightTokens.zIndex // = ui-v4 tokens.css --z-* (sticky 40, popover 1350, modal 1300, toast 1400)

type Status = Record<"success" | "warning" | "danger" | "info", string>
/** The AA-safe text/UI tokens every block declares (each block is solved against its own context). */
function textTokens(o: {
  fgMuted: string
  fgSubtle: string
  ring: string
  accentText: string[]
  status: Status
  statusText?: Partial<Status>
  on: string[]
  control: string[]
}): Record<string, Value> {
  const st = (s: keyof Status) =>
    aa(
      `the ${s} fill's own colour${o.statusText?.[s] ? " (source text token)" : ""}`,
      o.statusText?.[s] ?? o.status[s]
    )
  return {
    "sf-fg-muted": aa("GS --fg-muted", o.fgMuted),
    "sf-fg-subtle": aa("GS --fg-subtle", o.fgSubtle),
    "sf-ring": aa("GP --gg-ring / --color-ring", o.ring),
    "sf-accent-text": aa("GS/GP --accent-text", ...o.accentText),
    "sf-on-accent": aa(
      "GS --accent-fg (#fff), else the brand text colour",
      ...o.on
    ),
    "sf-on-accent-hover": aa(
      "GS --accent-fg (#fff), else the brand text colour",
      ...o.on
    ),
    "sf-accent-fg": "var(--sf-on-accent)",
    "sf-success-text": st("success"),
    "sf-warning-text": st("warning"),
    "sf-danger-text": st("danger"),
    "sf-info-text": st("info"),
    "sf-on-success": aa("#fff, else the brand text colour", ...o.on),
    "sf-on-warning": aa("#fff, else the brand text colour", ...o.on),
    "sf-on-danger": aa("#fff, else the brand text colour", ...o.on),
    "sf-on-info": aa("#fff, else the brand text colour", ...o.on),
    "sf-cta-fg": aa("GP --gg-fg (#fff), else the brand text colour", ...o.on),
    "sf-control-border": aa(
      "the muted text colours (no control-border role in the source; 1.4.11)",
      ...o.control
    ),
    "sf-track": aa(
      "the muted text colours (no track role in the source; 1.4.11)",
      ...o.control
    ),
  }
}

const CTA = {
  "sf-cta-bg": "var(--wa-gg-bg)",
  "sf-cta-bg-hover": "var(--wa-gg-bg-strong)",
  "sf-cta-border": "transparent",
  "sf-cta-shadow": "var(--wa-gg-shadow)",
  "sf-cta-shadow-hover": "var(--wa-gg-shadow-strong)",
}
/**
 * The glass on the plain components: each token a kit component reads, pointed at the glass value above it. The components
 * know no glass; a new look is another map like this one. Every key also stands in `SKIN_TOKENS` (material.ts).
 */
const SKIN: Record<SkinToken, string> = {
  "sf-fill": "var(--sf-cta-bg)",
  "sf-fill-hover": "var(--sf-cta-bg-hover)",
  "sf-on-fill": "var(--sf-cta-fg)",
  "sf-fill-shadow": "var(--sf-cta-shadow)",
  "sf-fill-backdrop": "var(--sf-mat-backdrop-control)",
  "sf-fill-weight": "600",
  "sf-selected-bg": "var(--sf-cta-bg-hover)",
  "sf-selected-fg": "var(--sf-cta-fg)",
  "sf-selected-shadow": "var(--sf-cta-shadow)",
  "sf-selected-border": "var(--sf-cta-border)",
  "sf-tab-radius": "var(--sf-radius-control)",
  "sf-tab-line": "0px",
  "sf-tabs-line": "0px",
  "sf-tabs-pad": "4px 4px 8px",
  "sf-outline-bg": "var(--wa-control-bg)",
  "sf-outline-shadow": "var(--sf-mat-highlight)",
  "sf-field-fill": "var(--wa-control-bg)", // the top bar's pills and search
  "sf-surface-sheen": "var(--sf-mat-sheen)",
  "sf-surface-shadow": "var(--sf-mat-highlight), var(--sf-shadow-1)",
  "sf-dialog-bg": "var(--wa-card-elevated)",
  "sf-dialog-backdrop": "var(--sf-mat-backdrop)",
  "sf-notice-info-bg": "var(--sf-accent-soft)",
  "sf-notice-info-border": "var(--sf-mat-border)",
  "sf-notice-info-title": "var(--sf-accent-text)",
  "sf-notice-info-text": "var(--sf-fg)",
}
const flat = { blur: 0 }
const TEAL_LIGHT_STATUS: Status = {
  success: "#059669",
  warning: "#D97706",
  danger: "#DC2626",
  info: "#3B82F6",
}
const TEAL_DARK_STATUS: Status = {
  success: "#34D399",
  warning: "#F59E0B",
  danger: "#F87171",
  info: "#3B82F6",
}

const tealLight: Block = {
  selector: ":root,\n[data-theme='light']",
  colorScheme: "light",
  props: {
    // type, geometry, motion, stacking: brand-independent
    // The original /dashboard renders its content in DashboardLanding.tsx FONT (the Inter stack) and loads no Geist; the
    // glass app loads no web font either (pass 3), so the stack starts at Inter. The shell chrome uses --wa-font-shell.
    "sf-font-sans":
      "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif", // DashboardLanding.tsx FONT
    "sf-font-display": "var(--sf-font-sans)",
    "sf-font-mono":
      "var(--font-geist-mono, 'Geist Mono'), ui-monospace, SFMono-Regular, Menlo, monospace", // V1 (neon-shell)
    "sf-text-xs": "12px",
    "sf-text-sm": "13px",
    "sf-text-base": "14px",
    "sf-text-lg": "16px",
    "sf-text-xl": "24px",
    "sf-text-2xl": "26px", // V1 (neon-shell)
    "sf-radius-control": "8px",
    "sf-radius-surface": "12px", // ui-v4 --radius-sm / --radius-md
    "sf-radius-overlay": "14px", // GS floating layers `border-radius: 14px`
    "sf-radius-pill": "999px",
    "sf-control-h-sm": "32px",
    "sf-control-h-md": "36px",
    "sf-control-h-lg": "40px",
    "sf-density": "1", // V1 (neon-shell)
    "sf-duration-fast": "150ms", // GS primary action `transition: all 150ms`
    "sf-duration-base": "200ms",
    "sf-duration-slow": "320ms", // ui-v4 --duration-base / --duration-slow
    "sf-ease": "cubic-bezier(0.2, 0.8, 0.2, 1)", // V1 (neon-shell)
    "sf-z-sticky": String(Z.sticky),
    "sf-z-popover": String(Z.popover),
    "sf-z-dialog": String(Z.modal),
    "sf-z-toast": String(Z.toast),
    // Component roles added for Atlas fidelity (WS4 T-4…T-10): in glass each one aliases what the components use today,
    // so the glass look does not change.
    "sf-radius-card": "var(--sf-radius-surface)",
    "sf-radius-menu": "var(--sf-radius-overlay)",
    "sf-radius-dialog": "var(--sf-radius-overlay)",
    "sf-radius-button": "var(--sf-radius-control)",
    "sf-radius-nav": "var(--sf-radius-control)",
    "sf-button-secondary-hover": "var(--sf-surface-3)", // WP01: the secondary Button's pre-round-2 hover fill (optional component token)
    "sf-field-h-md": "var(--sf-control-h-md)",
    "sf-control-text": "var(--sf-text-sm)",
    "sf-weight-control": "500",
    "sf-text-body": "var(--sf-text-sm)",
    "sf-shadow-menu": "var(--sf-shadow-overlay)",
    "sf-shadow-dialog": "var(--sf-shadow-overlay)",
    "sf-button-shadow": "var(--sf-shadow-1)",
    "sf-border-subtle": "var(--sf-border)",
    "sf-chip": "var(--sf-surface-2)",
    "sf-panel": "var(--sf-surface)",
    // teal-green light: GS html[data-skin=solo-glass][data-theme=light], GP [data-theme=light]
    "sf-bg": "#F5F0EB", // GS --bg
    "sf-bg-subtle": "#EDE8E3", // GS --bg-sunken
    "sf-surface": "#FFFFFF", // GS --bg-elev-1 rgba(255,255,255,.80): the colour; the .80 is --sf-mat-opacity
    "sf-surface-2": "#FFFFFF", // GS --bg-elev-2 (same colour)
    "sf-surface-3": "#FFFFFF", // GS --bg-hover rgba(255,255,255,.92) (same colour)
    "sf-overlay": "rgba(255, 255, 255, 0.82)", // GS --glass-strong
    "sf-fg": "#1D1D1F", // GS --fg
    "sf-border": "rgba(0, 0, 0, 0.06)",
    "sf-border-strong": "rgba(0, 0, 0, 0.12)", // GS --border / --border-strong
    "sf-accent": "#0D9488", // GS --accent
    "sf-accent-hover": "#0F766E", // GS --accent-700 = --se-accent-primary-hover
    "sf-accent-soft": "color-mix(in srgb, #0D9488 15%, transparent)", // GS A9 "15 % tint" of the accent
    "sf-success": TEAL_LIGHT_STATUS.success, // GS --status-ok
    "sf-success-soft": "color-mix(in srgb, #059669 15%, transparent)", // GS --se-success-subtle
    "sf-warning": TEAL_LIGHT_STATUS.warning, // GS --se-warning
    "sf-warning-soft": "color-mix(in srgb, #D97706 15%, transparent)", // GS --se-warning-subtle
    "sf-danger": TEAL_LIGHT_STATUS.danger, // GS --danger
    "sf-danger-soft": "rgba(220, 38, 38, 0.10)", // GS --danger-bg
    "sf-info": TEAL_LIGHT_STATUS.info, // GP --d7-selection
    "sf-info-soft": "rgba(59, 130, 246, 0.20)", // GP --d7-primary-20
    ...textTokens({
      fgMuted: "#6E6E73",
      fgSubtle: "#A1A1A6",
      ring: "#106A64",
      accentText: ["#0F766E", "#106A64"],
      status: TEAL_LIGHT_STATUS,
      on: ["#FFFFFF", "#1D1D1F"],
      control: ["#A1A1A6", "#6E6E73"],
    }),
    // GP --d7-cyan, --d7-pink, GS --db-amber, GP --d7-selection, --d7-green, --d7-text-secondary. The sources name these
    // colours but give no series order; the order is V1's. Round 2 (WP09): cyan and green were series 1 and 2, which
    // the library draws side by side by default and which are 0.049 apart in OKLab (aio2 atlas-ui-1 chart-distinctness
    // needs ≥ 0.08), so green moved to series 5; every adjacent pair is now ≥ 0.14 (validation-report.json → charts).
    "sf-chart-1": "#0D9488",
    "sf-chart-2": "#DB2777",
    "sf-chart-3": "#D97706",
    "sf-chart-4": "#3B82F6",
    "sf-chart-5": "#059669",
    "sf-chart-6": "#6E6E73",
    "sf-shadow-1": "0 2px 8px rgba(0, 0, 0, 0.05)", // GS --shadow-sm
    "sf-shadow-2": "0 8px 32px rgba(0, 0, 0, 0.08)", // GS --shadow-lg
    "sf-shadow-3": "0 24px 48px rgba(0, 0, 0, 0.10)",
    "sf-shadow-overlay": "0 24px 48px rgba(0, 0, 0, 0.10)", // GS --db-shadow-modal
    ...CTA,
    ...SKIN,
    "sf-field-shadow": "var(--sf-mat-highlight)",
  },
  shell: {
    "gg-bg":
      "linear-gradient(135deg, rgba(15, 118, 110, 0.90), rgba(17, 94, 89, 0.95))", // GP --gg-bg light
    "gg-bg-strong":
      "linear-gradient(135deg, rgba(15, 118, 110, 0.96), rgba(17, 94, 89, 1))", // GP --gg-bg-strong light
    "gg-shadow":
      "0 2px 12px rgba(13, 148, 136, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.25)", // GP --gg-shadow light
    "gg-shadow-strong":
      "0 4px 24px rgba(13, 148, 136, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.3)", // GP --gg-shadow-strong light
    "gg-fg": "var(--sf-cta-fg)", // GP --gg-fg #fff where it passes AA on --gg-bg; the AA-safe CTA label otherwise
    "gg-tone": "#106A64", // GP --gg-tone light
    panel: "rgba(255, 255, 255, 0.65)", // GS --glass (the shell gutter tone)
    "orb-1": "rgba(13, 148, 136, 0.18)",
    "orb-2": "rgba(5, 150, 105, 0.12)", // V1 (dashboard decoration)
    // ── WebAlly shell group (WS3 pass 3 "token values I need"; brand-independent unless the brand block restates them)
    "gg-tone-text": aa(
      "GP --gg-tone light, where the shell writes text in the brand tone",
      "#106A64"
    ),
    dot: "rgba(0, 0, 0, 0.06)", // GS --dot light (the canvas well's dot grid, l.485-503)
    "dot-grid": "24px", // GS canvas well background-size 24px 24px (l.486)
    "well-highlight": "rgba(0, 0, 0, 0.03)", // GS canvas well light: radial-gradient(900px circle at 12% 0%, rgba(0,0,0,.03) …) l.502
    line: "var(--sf-border)", // GS --border (teal: the hairline border; the webally.ai brand restates it)
    "control-bg": "rgba(255, 255, 255, 0.8)", // GS --bg-elev-1 light (top-bar pills, search)
    card: "rgba(255, 255, 255, 0.8)", // GS --se-bg-raised light (landing cards; DashboardLanding)
    "card-elevated": "rgba(255, 255, 255, 0.9)", // GS --se-bg-elevated light
    "card-border": "rgba(0, 0, 0, 0.06)",
    "card-border-strong": "rgba(0, 0, 0, 0.12)", // GS --se-border-default / --se-border-strong light
    "landing-fg": aa("GS --se-text-primary", "#1D1D1F"),
    "landing-fg-2": aa("GS --se-text-secondary", "#6E6E73"),
    "font-shell":
      "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', system-ui, sans-serif", // neon-shell .dashboard-shell-v2 (the customizer's "System" stack)
    "font-landing": "var(--sf-font-sans)", // DashboardLanding.tsx FONT = --sf-font-sans (a customizer font set on --sf-font-sans reaches both)
    "tooltip-bg": "#0b0b0c", // neon-shell .micro-sidebar tooltip l.1276-1300: var(--ink-950)
    "tooltip-fg": aa("neon-shell rail tooltip var(--ink-50)", "#f6f6f6"),
    "tooltip-border": "color-mix(in oklab, #f6f6f6 12%, transparent)", // same rule: color-mix(in oklab, var(--ink-50) 12%, transparent)
    // Phone / tablet drawers (WP13; neon-shell.css l.2022-2240 under glass-skin.css l.161-170): the original's drawer is
    // the transparent chrome over a 55 % ink scrim blurred 2 px; its dark text there is 3.9:1 / 1.1:1, so V1 (WP13) adds a
    // 20 % ink drawer tint and light drawer text in both modes (checked over the lightest page colour behind the scrim).
    scrim: "color-mix(in oklab, #0b0b0c 55%, transparent)", // neon-shell drawer backdrop: 55 % ink
    "scrim-backdrop": "blur(2px)", // neon-shell drawer backdrop blur (none under the kill switches: opaqueOverrides)
    "drawer-bg": "color-mix(in oklab, #0b0b0c 20%, transparent)", // V1 (WP13) drawer tint
    "drawer-fg": "#f5f5f7",
    "drawer-fg-muted": "#e5e5ea",
    "drawer-ring": "#f5f5f7", // V1 (WP13) drawer text and focus ring
    // Layout (the original shell geometry the customizer's vertical / horizontal / both layouts reflow; neon-shell.css
    // .dashboard-shell-v2 l.955-990, M3 Layout reflow l.5105-5180, horizontal nav l.5190-5260; glass-skin canvas l.480-505).
    "topbar-h": "60px", // --shell-topbar-h
    "rail-w": "64px",
    "rail-w-expanded": "160px",
    "panel-w": "280px", // grid: 64px 1fr / 160px 280px 1fr
    "well-gap": "10px",
    "well-radius": "16px", // .dashboard-shell-v2__canvas margin / border-radius (glass)
    "hnav-item-h": "36px",
    "hnav-gap": "4px", // .topbar-premium__horizontal-nav__item min-height; nav gap var(--s-1)
    "shell-ease": "cubic-bezier(0.16, 1, 0.3, 1)", // grid-template-columns 320ms transition
  },
  material: {
    opacity: 0.8, // GS --bg-elev-1 alpha
    surface: { blur: 40, saturation: 1.8 }, // GP --gg-backdrop light
    // GS ERR-336: the chrome regions (top bar, rail, submenu, component panel) are `backdrop-filter: none` over the
    // shell gutter tone; only floating layers and the glassy controls blur.
    // scrim: the original palette backdrop `.command-palette-primitive__backdrop { background: rgba(0,0,0,.5); backdrop-filter:
    // blur(6px) }` (WP04 R-WP09; the library CommandPalette reads --sf-mat-backdrop-scrim).
    roles: {
      chrome: flat,
      panel: flat,
      control: { blur: 40, saturation: 1.8 },
      scrim: { blur: 6 },
    },
    sheen: {
      angle: 135,
      from: "rgba(255, 255, 255, 0.35)",
      to: "rgba(255, 255, 255, 0)",
      toStop: 55,
    }, // V1 (not in the source)
    highlight: { y: 1, color: "rgba(255, 255, 255, 0.25)" }, // GP --gg-shadow light inset
    border: "rgba(0, 0, 0, 0.06)", // GS --border
  },
}

const tealDark: Block = {
  selector: "[data-theme='dark']",
  colorScheme: "dark",
  props: {
    "sf-bg": "#1A1A1C",
    "sf-bg-subtle": "#1E1E20",
    "sf-surface": "#242426", // GS --bg / --bg-sunken / --bg-elev-1
    "sf-surface-2": "#2C2C2E", // GS --bg-hover = GP --d7-surface-hover
    "sf-surface-3": "#323234", // GP --d7-surface-elevated
    "sf-overlay": "rgba(38, 38, 40, 0.88)", // GS --glass-strong
    "sf-dialog-bg": "var(--sf-overlay)",
    "sf-fg": "#F5F5F7", // GS --fg
    "sf-border": "rgba(255, 255, 255, 0.06)",
    "sf-border-strong": "rgba(255, 255, 255, 0.12)",
    "sf-accent": "#0D9488",
    "sf-accent-hover": "#0F766E",
    "sf-accent-soft": "color-mix(in srgb, #2DD4BF 15%, transparent)", // GS A9 15 % tint of --accent-text (dark)
    "sf-success": TEAL_DARK_STATUS.success,
    "sf-success-soft": "color-mix(in srgb, #34D399 15%, transparent)", // GS --status-ok, --se-success-subtle
    "sf-warning": TEAL_DARK_STATUS.warning,
    "sf-warning-soft": "color-mix(in srgb, #F59E0B 15%, transparent)", // GS --se-warning(-subtle)
    "sf-danger": TEAL_DARK_STATUS.danger,
    "sf-danger-soft": "rgba(248, 113, 113, 0.12)", // GS --danger / --danger-bg
    "sf-info": TEAL_DARK_STATUS.info,
    "sf-info-soft": "rgba(59, 130, 246, 0.20)", // GP --d7-selection / --d7-primary-20
    ...textTokens({
      fgMuted: "#A1A1A6",
      fgSubtle: "#6E6E73",
      ring: "#14B8A6",
      accentText: ["#2DD4BF"],
      status: TEAL_DARK_STATUS,
      on: ["#FFFFFF", "#1A1A1C"],
      control: ["#6E6E73", "#A1A1A6"],
    }),
    "sf-chart-1": "#2DD4BF",
    "sf-chart-2": "#F472B6",
    "sf-chart-3": "#F59E0B",
    "sf-chart-4": "#3B82F6",
    "sf-chart-5": "#34D399",
    "sf-chart-6": "#A1A1A6", // GP --d7-* dark, GS --db-amber (same series order as light)
    "sf-shadow-1": "0 2px 8px rgba(0, 0, 0, 0.3)",
    "sf-shadow-2": "0 8px 32px rgba(0, 0, 0, 0.4)", // GS --shadow-sm / --shadow-lg
    "sf-shadow-3": "0 24px 48px rgba(0, 0, 0, 0.32)",
    "sf-shadow-overlay": "0 24px 48px rgba(0, 0, 0, 0.32)", // GS --db-shadow-modal
  },
  shell: {
    "gg-bg":
      "linear-gradient(135deg, rgba(13, 148, 136, 0.35), rgba(0, 123, 81, 0.40))", // GP --gg-bg dark
    "gg-bg-strong":
      "linear-gradient(135deg, rgba(13, 148, 136, 0.55), rgba(0, 123, 81, 0.60))",
    "gg-shadow":
      "0 2px 10px rgba(13, 148, 136, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.08)",
    "gg-shadow-strong":
      "0 4px 20px rgba(13, 148, 136, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.12)",
    "gg-tone": "#14B8A6", // GP --gg-tone dark
    panel: "rgba(38, 38, 40, 0.72)", // GS --glass dark
    "orb-1": "rgba(45, 212, 191, 0.10)",
    "orb-2": "rgba(52, 211, 153, 0.07)", // V1
    "gg-tone-text": aa("GP --gg-tone dark (text use)", "#14B8A6"),
    dot: "rgba(255, 255, 255, 0.04)", // GS --dot dark
    "well-highlight": "rgba(255, 255, 255, 0.04)", // GS canvas well dark: radial-gradient(900px circle at 12% 0%, rgba(255,255,255,.04) …) l.495
    "control-bg": "#242426", // GS --bg-elev-1 dark
    card: "#242426",
    "card-elevated": "#323234", // GS --se-bg-raised / --se-bg-elevated dark
    "card-border": "rgba(255, 255, 255, 0.06)",
    "card-border-strong": "rgba(255, 255, 255, 0.12)", // GS --se-border-default / -strong dark
    "landing-fg": aa("GS --se-text-primary dark", "#F5F5F7"),
    "landing-fg-2": aa("GS --se-text-secondary dark", "#A1A1A6"),
  },
  material: {
    opacity: 0.72, // GS --glass dark alpha
    surface: { blur: 40, saturation: 1.6 }, // GP --gg-backdrop dark
    roles: { control: { blur: 40, saturation: 1.6 } },
    sheen: {
      angle: 135,
      from: "rgba(255, 255, 255, 0.06)",
      to: "rgba(255, 255, 255, 0)",
      toStop: 55,
    }, // V1
    highlight: { y: 1, color: "rgba(255, 255, 255, 0.08)" }, // GP --gg-shadow dark inset
    border: "rgba(255, 255, 255, 0.06)",
  },
}

// webally.ai orange: GP html[data-brand="webally-ai"][data-skin="solo-glass"][data-theme=light|dark] (PALETTE.md).
// Warning, danger and info are not set by the brand block (GP: "--danger stays red"); the teal fills are inherited.
const orangeLight: Block = {
  selector:
    'html[data-brand="webally-ai"],\nhtml[data-brand="webally-ai"][data-theme="light"]',
  colorScheme: "light",
  props: {
    "sf-bg": "#faf6f1",
    "sf-bg-subtle": "#f3f2ee",
    "sf-surface": "#ffffff", // brand.canvas, canvas.alt, surface
    "sf-surface-2": "#fcfcfb", // --d7-surface-elevated (brand.surface.input)
    "sf-surface-3": "#ededed", // --bg-hover (brand.surface.grey)
    "sf-overlay": "#ffffffd9", // --bg-panel / --glass (brand.nav.float.bg)
    "sf-fg": "#18191b", // brand.text
    "sf-border": "#1118271a", // --d7-border (brand.border.hairline)
    "sf-border-strong": "#cbc7c3", // brand.border.soft
    "sf-accent": "#ff3c00",
    "sf-accent-hover": "#e63600", // brand.accent, brand.accent.70
    "sf-accent-soft": "#fff3ee", // --accent-50 (brand.accent.10)
    "sf-success": "#c22d00",
    "sf-success-soft": "#ffe1d6", // --status-ok (brand.accent.80), --color-success-100
    ...textTokens({
      fgMuted: "#6f6c6a",
      fgSubtle: "#949494",
      ring: "#111827",
      accentText: ["#c22d00"],
      status: { ...TEAL_LIGHT_STATUS, success: "#c22d00" },
      on: ["#ffffff", "#18191b"],
      control: ["#949494", "#6f6c6a"],
    }),
    "sf-chart-1": "#ff3c00",
    "sf-chart-2": "#c22d00",
    "sf-chart-3": "#ff7a4d", // brand.accent, accent.80, accent.50
    "sf-shadow-1": "0 8px 28px #312e2e14", // --d7-shadow (brand.shadow.card)
    "sf-shadow-2": "0 8px 24px #0000001f", // --shadow-md (brand.shadow.dropdown)
    "sf-shadow-3": "0 20px 60px #312e2e1f, 0 2px 6px #312e2e0f",
    "sf-shadow-overlay": "0 20px 60px #312e2e1f, 0 2px 6px #312e2e0f", // --shadow-lg (brand.shadow.float)
  },
  shell: {
    "gg-bg": "linear-gradient(135deg, #ff5a1f 0%, #ff3c00 55%, #e63600 100%)", // brand.band.orange
    "gg-bg-strong": "linear-gradient(90deg, #e63600, #f54100)", // brand.gradient.accent.bar
    // the owner's text on the orange fill (AG-21, AG-22): <body> of an app with this brand reads it, so no page types it
    "brand-ink": "#ffffff",
    "gg-shadow": "0 8px 28px #312e2e14",
    "gg-shadow-strong": "0 20px 60px #312e2e1f, 0 2px 6px #312e2e0f",
    "gg-tone": "#c22d00", // brand.accent.80
    panel: "#ffffffd9", // brand.nav.float.bg
    "orb-1": "rgba(255, 60, 0, 0.10)",
    "orb-2": "rgba(255, 122, 77, 0.08)", // V1
    "gg-tone-text": aa(
      "GP --gg-tone light (brand.accent.80; text use)",
      "#c22d00"
    ),
    line: "#e2e2e2", // GP --border light (brand.border)
    "control-bg": "#ffffff", // GP --bg-elev-1 light (brand.surface)
    // Landing card, card border, dot and well: the brand block restates none of them (GS values stay). The landing text
    // keeps the GS colours too; it is restated so its AA solution is checked against this brand's backgrounds.
    "landing-fg": aa(
      "GS --se-text-primary (not restated by the brand)",
      "#1D1D1F"
    ),
    "landing-fg-2": aa(
      "GS --se-text-secondary (not restated by the brand)",
      "#6E6E73"
    ),
  },
  material: { opacity: 0.85, border: "#1118271a" }, // --bg-panel alpha (d9); brand.border.hairline
}

const orangeDark: Block = {
  selector: 'html[data-brand="webally-ai"][data-theme="dark"]',
  colorScheme: "dark",
  props: {
    "sf-bg": "#121110",
    "sf-bg-subtle": "#181716",
    "sf-surface": "#1c1b19",
    "sf-surface-2": "#201f1d",
    "sf-surface-3": "#262422",
    "sf-overlay": "#1c1b19d9",
    "sf-fg": "#f1ede8",
    "sf-border": "#ffffff1a",
    "sf-border-strong": "#3a3632",
    "sf-accent": "#ff3c00",
    "sf-accent-hover": "#e63600",
    "sf-accent-soft": "#3a1d12", // --accent-100 dark (brand.accent.20)
    "sf-success": "#ff7a4d",
    "sf-success-soft": "#3a1d12", // --status-ok dark (brand.accent.50)
    ...textTokens({
      fgMuted: "#aaa39c",
      fgSubtle: "#8a847e",
      ring: "#f6f2ed",
      accentText: ["#ff7a4d"],
      status: { ...TEAL_DARK_STATUS, success: "#ff7a4d" },
      on: ["#ffffff", "#121110"],
      control: ["#8a847e", "#aaa39c"],
    }),
    "sf-chart-1": "#ff7a4d",
    "sf-chart-2": "#ff3c00",
    "sf-chart-3": "#ffa98a",
    "sf-shadow-1": "0 8px 28px #00000059",
    "sf-shadow-2": "0 8px 24px #00000073",
    "sf-shadow-3": "0 20px 60px #00000073, 0 2px 6px #0000004d",
    "sf-shadow-overlay": "0 20px 60px #00000073, 0 2px 6px #0000004d",
  },
  shell: {
    "gg-bg": "linear-gradient(135deg, #ff5a1f 0%, #ff3c00 55%, #e63600 100%)",
    "gg-bg-strong": "linear-gradient(90deg, #e63600, #f54100)",
    "brand-ink": "#ffffff",
    "gg-shadow": "0 8px 28px #00000059",
    "gg-shadow-strong": "0 20px 60px #00000073, 0 2px 6px #0000004d",
    "gg-tone": "#ff7a4d",
    panel: "#1c1b19d9",
    "orb-1": "rgba(255, 60, 0, 0.08)",
    "orb-2": "rgba(255, 122, 77, 0.05)", // V1
    "gg-tone-text": aa(
      "GP --gg-tone dark (brand.accent.50; text use)",
      "#ff7a4d"
    ),
    line: "#2e2b28", // GP --border dark (brand.border)
    "control-bg": "#1c1b19", // GP --bg-elev-1 dark (brand.surface)
    "landing-fg": aa(
      "GS --se-text-primary dark (not restated by the brand)",
      "#F5F5F7"
    ),
    "landing-fg-2": aa(
      "GS --se-text-secondary dark (not restated by the brand)",
      "#A1A1A6"
    ),
  },
  material: { opacity: 0.85, border: "#ffffff1a" },
}

// ── engine tokens (aio2 TokenSchema) from the source colours ────────────────
const COLOUR = /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3})\b|rgba?\([^)]*\)/gi
const oklchIn = (s: string) => s.replace(COLOUR, (c) => toOklch(c))
const plain = (v: Value) => {
  const x = isAa(v) ? v.aa[0]! : v
  if (typeof x !== "string")
    throw new Error("glass definition uses literals only")
  return x
}
const pick = (...blocks: Block[]) =>
  Object.fromEntries(
    blocks
      .flatMap((b) => Object.entries(b.props))
      .map(([k, v]) => [k, plain(v)])
  ) as Record<string, string>

function core(
  p: Record<string, string>,
  mode: "light" | "dark",
  name: string
): Tokens {
  const a = (v: string | undefined, label: string) => [v!, label] as const
  type Anchors = Record<string, readonly [string, string]>
  const ramp = (anchors: Anchors) => rampFromSource(anchors as never).ramp
  const accent = ramp({
    500: a(p["sf-accent"], "accent"),
    600: a(p["sf-accent-hover"], "accent-hover"),
  })
  // Annotated: the two branches have different keys, so the inferred union is not an Anchors record.
  const text: Anchors =
    mode === "light"
      ? {
          900: a(p["sf-fg"], "fg"),
          600: a(p["sf-fg-muted"], "fg-muted"),
          500: a(p["sf-fg-subtle"], "fg-subtle"),
        }
      : {
          50: a(p["sf-fg"], "fg"),
          300: a(p["sf-fg-muted"], "fg-muted"),
          400: a(p["sf-fg-subtle"], "fg-subtle"),
        }
  const surfaces: Anchors =
    mode === "light"
      ? { 50: a(p["sf-surface"], "surface"), 100: a(p["sf-bg"], "bg") }
      : { 900: a(p["sf-surface"], "surface"), 950: a(p["sf-bg"], "bg") }
  const one = (k: string) =>
    ramp({ [mode === "light" ? 600 : 400]: a(p[k], k) })
  return {
    meta: {
      name,
      version: "0.0.0",
      supportedModes: ["light", "dark"],
      description: `WebAlly glass ${name} ${mode} (V1 theme engine)`,
    },
    color: {
      ramps: {
        primary: accent,
        accent,
        secondary: one("sf-chart-2"),
        neutral: ramp(surfaces),
        ink: ramp(text),
        success: one("sf-success"),
        warning: one("sf-warning"),
        danger: one("sf-danger"),
        info: one("sf-info"),
      },
    },
    typography: {
      fontFamily: { sans: p["sf-font-sans"]!, mono: p["sf-font-mono"]! },
      fontSize: Object.fromEntries(
        Object.entries(p)
          .filter(([k]) => k.startsWith("sf-text-"))
          .map(([k, v]) => [k.slice(8), v])
      ),
      fontWeight: { regular: 400, medium: 500, semibold: 600, bold: 700 },
      lineHeight: { normal: 1.5 },
    },
    spacing: atlasLightTokens.spacing,
    radius: {
      control: p["sf-radius-control"]!,
      surface: p["sf-radius-surface"]!,
      overlay: p["sf-radius-overlay"]!,
      pill: p["sf-radius-pill"]!,
    },
    shadow: {
      sm: oklchIn(p["sf-shadow-1"]!),
      md: oklchIn(p["sf-shadow-2"]!),
      lg: oklchIn(p["sf-shadow-3"]!),
      xl: oklchIn(p["sf-shadow-overlay"]!),
    },
    motion: {
      duration: {
        fast: p["sf-duration-fast"]!,
        base: p["sf-duration-base"]!,
        slow: p["sf-duration-slow"]!,
      },
      easing: { out: p["sf-ease"]! },
    },
    zIndex: Z,
    density: atlasLightTokens.density,
  }
}

const teal: Brand = {
  id: "glass-green",
  label: "Teal-green (base line)",
  core: {
    light: core(pick(tealLight), "light", "glass-green"),
    dark: core(pick(tealLight, tealDark), "dark", "glass-green"),
  },
  light: tealLight,
  dark: tealDark,
}
const orange: Brand = {
  id: "webally-ai",
  label: "Orange (webally.ai, b54c4bfee)",
  core: {
    light: core(pick(tealLight, orangeLight), "light", "webally-ai"),
    dark: core(
      pick(tealLight, tealDark, orangeLight, orangeDark),
      "dark",
      "webally-ai"
    ),
  },
  light: orangeLight,
  dark: orangeDark,
}

export const weballyGlass: ThemeDefinition = {
  id: "webally-glass",
  output: "webally-glass.css",
  source: import.meta.filename,
  header:
    'WebAlly glass theme, compiled from solonomous-ultra glass-skin.css + glass-palette.css @ b54c4bfee (theme-engine/inputs/ultra-ui-v4-skin). Brands: glass-green (teal, base) and webally-ai (orange, [data-brand="webally-ai"]).',
  brands: [teal, orange],
  contexts: [
    { theme: "light", label: "teal light", brandId: "glass-green" },
    { theme: "dark", label: "teal dark", brandId: "glass-green" },
    {
      theme: "light",
      brand: "webally-ai",
      label: "orange light",
      brandId: "webally-ai",
    },
    {
      theme: "dark",
      brand: "webally-ai",
      label: "orange dark",
      brandId: "webally-ai",
    },
  ],
  // What the dashboard paints behind glass and translucent fills (pass 3 shell): the page background, the shell gutter
  // (the --wa-panel tone over it) and the canvas well (its radial highlight over it, peak at 12% 0%). The well's dot grid
  // is 1px dots on a 24px grid (≈0.5% of the area, below any text run's background statistics) and is not a text
  // backdrop. The orbs are no longer painted by the shell (pass 3), so they are not a backdrop either; the tokens stay.
  backdrops: (c) => [
    c["--sf-bg"]!,
    [c["--wa-panel"] ?? "transparent"],
    [c["--wa-well-highlight"] ?? "transparent"],
  ],
  // The structural density scale (ui-ux-7 = ui-v4); the glass sources define none of their own.
  density: Object.fromEntries(
    Object.entries(atlasLightTokens.density!).map(([k, v]) => [
      k,
      { spacing: v.spacingScale, text: v.fontSizeScale },
    ])
  ),
  // Radius presets ([data-radius]): the glass radii ARE the original's `glass` preset (control sm 8, surface md 12,
  // floating layers lg 14); card, menu, dialog, button and nav alias these three and follow.
  radiusRoles: {
    "radius-control": "sm",
    "radius-surface": "md",
    "radius-overlay": "lg",
  },
  requiredShell: [
    "gg-bg",
    "gg-bg-strong",
    "gg-shadow",
    "gg-shadow-strong",
    "gg-fg",
    "gg-tone",
    "panel",
    "orb-1",
    "orb-2",
    // WS3 pass 3 shell group (round 2, WP09)
    "dot",
    "well-highlight",
    "line",
    "control-bg",
    "card",
    "card-elevated",
    "card-border",
    "card-border-strong",
    "landing-fg",
    "landing-fg-2",
    "font-shell",
    "font-landing",
    "tooltip-bg",
    "tooltip-fg",
    "tooltip-border",
    "gg-tone-text",
    "dot-grid",
    "topbar-h",
    "rail-w",
    "rail-w-expanded",
    "panel-w",
    "well-gap",
    "well-radius",
    "hnav-item-h",
    "hnav-gap",
    "shell-ease",
    // WP13 drawers
    "scrim",
    "scrim-backdrop",
    "drawer-bg",
    "drawer-fg",
    "drawer-fg-muted",
    "drawer-ring",
  ],
  // The drawer as it presents: any page colour behind it (page, surfaces, gutter, a landing card, or the page's own
  // light text in dark), then the scrim, then the drawer tint. The 2 px scrim blur only averages the page, so the
  // unblurred extremes bound it.
  layers: {
    drawer: (c) =>
      [
        "--sf-bg",
        "--sf-surface",
        "--sf-surface-2",
        "--wa-panel",
        "--wa-card",
        "--sf-fg",
        "--wa-landing-fg",
      ].map((k) => [
        c[k] ?? "transparent",
        c["--wa-scrim"] ?? "transparent",
        c["--wa-drawer-bg"] ?? "transparent",
      ]),
  },
  // The scrim dims the page; reduced transparency removes its blur (scrim-backdrop), not the dim.
  keepTranslucent: ["--wa-scrim"],
  extraPairs: [
    {
      fg: "sf-on-fill",
      on: ["sf-fill", "sf-fill-hover"],
      min: 4.5,
      why: "words on the brand fill of the plain components (1.4.3)",
    },
    {
      fg: "sf-selected-fg",
      on: ["sf-selected-bg"],
      min: 4.5,
      why: "words on the selected item (1.4.3)",
    },
    {
      fg: "sf-notice-info-title",
      on: ["sf-notice-info-bg"],
      min: 4.5,
      why: "title of the info notice (1.4.3)",
    },
    {
      fg: "sf-notice-info-text",
      on: ["sf-notice-info-bg"],
      min: 4.5,
      why: "text of the info notice (1.4.3)",
    },
    {
      fg: "wa-gg-fg",
      on: ["wa-gg-bg", "wa-gg-bg-strong"],
      min: 4.5,
      why: "shell label on the glassy brand fill (1.4.3)",
    },
    {
      fg: "wa-gg-tone",
      on: ["bg", "surface", "glass"],
      min: 3,
      why: "shell focus outline (1.4.11)",
    },
    {
      fg: "wa-gg-tone-text",
      on: [
        "bg",
        "surface",
        "overlay",
        "glass",
        "backdrop",
        "wa-card",
        "wa-card-elevated",
      ],
      min: 4.5,
      why: "brand-tone text in the shell: projects link, current-workspace check, notification action (1.4.3)",
    },
    // Text the shell paints straight on the well / gutter (welcome, rail and submenu labels), on landing cards and on the
    // top-bar pills (search placeholder).
    ...["sf-fg", "sf-fg-muted", "wa-landing-fg", "wa-landing-fg-2"].map(
      (fg) => ({
        fg,
        on: ["backdrop", "wa-card", "wa-card-elevated", "wa-control-bg"],
        min: 4.5,
        why: "text on the shell well, gutter, landing cards and top-bar pills (1.4.3)",
      })
    ),
    {
      fg: "wa-landing-fg",
      on: ["surface", "overlay", "glass"],
      min: 4.5,
      why: "landing text in library surfaces and overlays (1.4.3)",
    },
    {
      fg: "wa-landing-fg-2",
      on: ["surface", "overlay", "glass"],
      min: 4.5,
      why: "landing secondary text in library surfaces and overlays (1.4.3)",
    },
    {
      fg: "wa-tooltip-fg",
      on: ["wa-tooltip-bg"],
      min: 4.5,
      why: "rail tooltip label (1.4.3)",
    },
    {
      fg: "wa-drawer-fg",
      on: ["drawer"],
      min: 4.5,
      why: "drawer text over the dimmed page (1.4.3)",
    },
    {
      fg: "wa-drawer-fg-muted",
      on: ["drawer"],
      min: 4.5,
      why: "drawer secondary text over the dimmed page (1.4.3)",
    },
    {
      fg: "wa-drawer-ring",
      on: ["drawer"],
      min: 3,
      why: "drawer focus ring (1.4.11)",
    },
  ],
  // The shell's top bar mixes --wa-panel at --wa-chrome-alpha (78 % by default in the app CSS): opaque under the switch.
  // Under the kill switches the drawers are opaque surfaces with the normal text, ring and no scrim blur (WP13).
  opaqueOverrides: {
    "--wa-chrome-alpha": "100%",
    "--wa-scrim-backdrop": "none",
    "--wa-drawer-bg": "var(--sf-surface)",
    "--wa-drawer-fg": "var(--sf-fg)",
    "--wa-drawer-fg-muted": "var(--sf-fg-muted)",
    "--wa-drawer-ring": "var(--sf-ring)",
  },
  // Page decoration is painted on the page background (the gutter tone, the well's dots and highlight, the orbs), the
  // tooltip border on the tooltip; their opaque fallbacks keep the look of the glass page.
  fallbackOver: {
    "--wa-panel": "--sf-bg",
    "--wa-dot": "--sf-bg",
    "--wa-well-highlight": "--sf-bg",
    "--wa-orb-1": "--sf-bg",
    "--wa-orb-2": "--sf-bg",
    "--wa-tooltip-border": "--wa-tooltip-bg",
  },
  extraCss: `body {\n  background: var(--sf-bg);\n  color: var(--sf-fg);\n  font-family: var(--sf-font-sans);\n}`,
}

export default weballyGlass
