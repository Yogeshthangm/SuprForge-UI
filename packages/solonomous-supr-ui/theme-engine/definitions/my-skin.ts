/**
 * MY SKIN: the only file you need to change for a new design. It is an empty starter, not a design: grey, flat, square-ish.
 * The theme made here gives the entire dashboard its look. Put the design's rules in this comment when you make one.
 *
 * 1. Change the colours in LIGHT and DARK.
 * 2. Change fonts, sizes, corners, shadows and motion in `shape`.
 * 3. Give the filled button, the selected item, tabs, fields, cards and dialogs their look in `look`.
 * 4. Change the frame around the pages (top bar, menu, page area) in `frame`.
 * 5. For glass, change `material`.
 *
 * `pnpm dev` rebuilds the skin each time you save. `pnpm check` says what is missing or hard to read.
 * AGENTS.md explains every group. Plain CSS values only; a value may use another token: "var(--sf-accent)".
 */
import type { Material, Value } from "../material.ts"
import { defineSkin, readable } from "../skin.ts"

// ── 1. Colours ──────────────────────────────────────────────────────────────────────────────────────────────────────
type Palette = Record<keyof typeof LIGHT, string>

const LIGHT = {
  page: "#F4F4F5", // behind everything
  pageQuiet: "#EDEDEF",
  card: "#FFFFFF", // cards, tables, fields
  cardQuiet: "#F7F7F8", // a tile on a card, hover
  cardStrong: "#ECECEE",
  popup: "#FFFFFF", // menus, pop-ups, dialogs
  text: "#18181B",
  textQuiet: "#5F5F68",
  textFaint: "#6F6F78", // placeholders
  line: "#E4E4E7",
  lineStrong: "#C9C9CF",
  controlLine: "#8A8A93", // edge of an unchecked box, track of a switch
  accent: "#27272A", // the main colour: main button, selected item
  accentHover: "#3F3F46",
  accentSoft: "#E9E9EC", // a light tint of the main colour
  accentText: "#27272A", // links
  onAccent: "#FFFFFF", // words on the main colour
  success: "#15803D",
  successSoft: "#E7F5EC",
  warning: "#B45309",
  warningSoft: "#FDF1DC",
  danger: "#B91C1C",
  dangerSoft: "#FCE9E9",
  info: "#1D4ED8",
  infoSoft: "#E8EEFD",
  onStatus: "#FFFFFF",
  // charts: neighbours must differ clearly
  chart1: "#27272A",
  chart2: "#2563EB",
  chart3: "#D97706",
  chart4: "#15803D",
  chart5: "#DB2777",
  chart6: "#71717A",
}

const DARK: Palette = {
  page: "#111113",
  pageQuiet: "#161619",
  card: "#1B1B1E",
  cardQuiet: "#222226",
  cardStrong: "#2A2A2F",
  popup: "#1F1F23",
  text: "#F4F4F5",
  textQuiet: "#A9A9B2",
  textFaint: "#96969F",
  line: "#2C2C31",
  lineStrong: "#46464D",
  controlLine: "#7C7C86",
  accent: "#E4E4E7",
  accentHover: "#FFFFFF",
  accentSoft: "#2E2E33",
  accentText: "#E4E4E7",
  onAccent: "#18181B",
  success: "#4ADE80",
  successSoft: "#14301F",
  warning: "#FBBF24",
  warningSoft: "#352811",
  danger: "#F87171",
  dangerSoft: "#3A1A1A",
  info: "#7DA7FB",
  infoSoft: "#18253F",
  onStatus: "#111113",
  chart1: "#E4E4E7",
  chart2: "#60A5FA",
  chart3: "#F59E0B",
  chart4: "#4ADE80",
  chart5: "#F472B6",
  chart6: "#A1A1AA",
}

const colours = (c: Palette): Record<string, Value> => ({
  "sf-bg": c.page,
  "sf-bg-subtle": c.pageQuiet,
  "sf-surface": c.card,
  "sf-surface-2": c.cardQuiet,
  "sf-surface-3": c.cardStrong,
  "sf-overlay": c.popup,
  "sf-fg": c.text,
  "sf-fg-muted": readable(c.textQuiet),
  "sf-fg-subtle": readable(c.textFaint),
  "sf-border": c.line,
  "sf-border-strong": c.lineStrong,
  "sf-control-border": readable(c.controlLine),
  "sf-track": readable(c.controlLine),
  "sf-ring": readable(c.accent), // the line around what the keyboard is on
  "sf-accent": c.accent,
  "sf-accent-hover": c.accentHover,
  "sf-accent-soft": c.accentSoft,
  "sf-accent-text": readable(c.accentText),
  "sf-on-accent": readable(c.onAccent),
  "sf-on-accent-hover": readable(c.onAccent),
  "sf-accent-fg": "var(--sf-on-accent)",
  "sf-cta-fg": readable(c.onAccent),
  "sf-success": c.success,
  "sf-success-soft": c.successSoft,
  "sf-success-text": readable(c.success),
  "sf-on-success": readable(c.onStatus),
  "sf-warning": c.warning,
  "sf-warning-soft": c.warningSoft,
  "sf-warning-text": readable(c.warning),
  "sf-on-warning": readable(c.onStatus),
  "sf-danger": c.danger,
  "sf-danger-soft": c.dangerSoft,
  "sf-danger-text": readable(c.danger),
  "sf-on-danger": readable(c.onStatus),
  "sf-info": c.info,
  "sf-info-soft": c.infoSoft,
  "sf-info-text": readable(c.info),
  "sf-on-info": readable(c.onStatus),
  "sf-chart-1": c.chart1,
  "sf-chart-2": c.chart2,
  "sf-chart-3": c.chart3,
  "sf-chart-4": c.chart4,
  "sf-chart-5": c.chart5,
  "sf-chart-6": c.chart6,
})

const shadows = (strength: number): Record<string, Value> => ({
  "sf-shadow-1": `0 1px 2px rgba(0, 0, 0, ${strength})`,
  "sf-shadow-2": `0 4px 16px rgba(0, 0, 0, ${strength})`,
  "sf-shadow-3": `0 12px 32px rgba(0, 0, 0, ${strength * 1.5})`,
  "sf-shadow-overlay": `0 8px 24px rgba(0, 0, 0, ${strength * 1.5})`,
})

// ── 2. Fonts, sizes, corners, motion ────────────────────────────────────────────────────────────────────────────────
const shape: Record<string, Value> = {
  // a web font is loaded in src/app/layout.tsx (next/font) and named here
  "sf-font-sans": "system-ui, -apple-system, 'Segoe UI', sans-serif",
  "sf-font-display": "var(--sf-font-sans)", // headings and big figures
  "sf-font-mono": "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
  "sf-text-xs": "12px",
  "sf-text-sm": "13px",
  "sf-text-base": "14px",
  "sf-text-lg": "16px",
  "sf-text-xl": "20px",
  "sf-text-2xl": "26px",
  "sf-text-body": "var(--sf-text-sm)",
  "sf-control-text": "var(--sf-text-sm)", // words on buttons and in fields
  "sf-weight-control": "500",
  // corners
  "sf-radius-control": "6px", // buttons and fields
  "sf-radius-surface": "8px", // cards and tables
  "sf-radius-overlay": "8px", // pop-ups
  "sf-radius-pill": "999px",
  "sf-radius-card": "var(--sf-radius-surface)",
  "sf-radius-menu": "var(--sf-radius-overlay)",
  "sf-radius-dialog": "var(--sf-radius-overlay)",
  "sf-radius-button": "var(--sf-radius-control)",
  "sf-radius-nav": "var(--sf-radius-control)",
  // heights
  "sf-control-h-sm": "32px",
  "sf-control-h-md": "36px",
  "sf-control-h-lg": "40px",
  "sf-field-h-md": "var(--sf-control-h-md)",
  "sf-density": "1",
  // motion
  "sf-duration-fast": "150ms",
  "sf-duration-base": "200ms",
  "sf-duration-slow": "320ms",
  "sf-ease": "cubic-bezier(0.2, 0.8, 0.2, 1)",
  // what lies above what: leave as it is
  "sf-z-sticky": "40",
  "sf-z-dialog": "1300",
  "sf-z-popover": "1350",
  "sf-z-toast": "1400",
}

// ── 3. The look of the components ───────────────────────────────────────────────────────────────────────────────────
// "initial" means plain: the component keeps its own flat look. Write a value to give it one.
const look: Record<string, Value> = {
  // the main button and every other filled part; a gradient is allowed
  "sf-cta-bg": "var(--sf-accent)",
  "sf-cta-bg-hover": "var(--sf-accent-hover)",
  "sf-cta-border": "transparent",
  "sf-cta-shadow": "0 0 #0000",
  "sf-cta-shadow-hover": "0 0 #0000",
  "sf-fill": "var(--sf-cta-bg)",
  "sf-fill-hover": "var(--sf-cta-bg-hover)",
  "sf-on-fill": "var(--sf-cta-fg)",
  "sf-fill-shadow": "var(--sf-cta-shadow)",
  "sf-fill-backdrop": "initial", // for example "blur(12px)"
  "sf-fill-weight": "initial", // for example "600"
  // the selected tab, segment or chip
  "sf-selected-bg": "initial",
  "sf-selected-fg": "initial",
  "sf-selected-shadow": "initial",
  "sf-selected-border": "initial",
  // tabs: "0px" lines and a corner make them pills
  "sf-tab-radius": "initial",
  "sf-tab-line": "initial",
  "sf-tabs-line": "initial",
  "sf-tabs-pad": "initial",
  // outlined and quiet buttons
  "sf-outline-bg": "initial",
  "sf-outline-shadow": "initial",
  "sf-button-shadow": "0 0 #0000",
  "sf-button-secondary-hover": "var(--sf-surface-3)",
  // fields
  "sf-field-fill": "initial",
  "sf-field-shadow": "initial",
  // cards, tables, notices
  "sf-surface-sheen": "initial", // a gradient over the surface
  "sf-surface-shadow": "initial",
  "sf-border-subtle": "var(--sf-border)",
  "sf-chip": "var(--sf-surface-2)",
  "sf-panel": "var(--sf-surface)",
  // menus and dialogs
  "sf-shadow-menu": "var(--sf-shadow-overlay)",
  "sf-shadow-dialog": "var(--sf-shadow-overlay)",
  "sf-dialog-bg": "initial",
  "sf-dialog-backdrop": "initial",
  // the blue "for your information" notice
  "sf-notice-info-bg": "initial",
  "sf-notice-info-border": "initial",
  "sf-notice-info-title": "initial",
  "sf-notice-info-text": "initial",
}

// ── 4. The frame: top bar, menu, page area ──────────────────────────────────────────────────────────────────────────
const frame = (c: Palette): Record<string, Value> => ({
  // the round section icon; the selected menu entry reads sf-cta-bg-hover and sf-cta-shadow-hover above
  "gg-bg": "var(--sf-cta-bg)",
  "gg-bg-strong": "var(--sf-cta-bg-hover)",
  "gg-shadow": "var(--sf-cta-shadow)",
  "gg-shadow-strong": "var(--sf-cta-shadow-hover)",
  "gg-fg": "var(--sf-cta-fg)",
  "gg-tone": readable(c.accent),
  "gg-tone-text": readable(c.accentText),
  // the gutter around the page area, and the page area
  panel: c.pageQuiet,
  line: "var(--sf-border)",
  dot: c.line, // the dots on the page area; "transparent" for none
  "well-highlight": "transparent", // a soft light in its corner
  "orb-1": "transparent",
  "orb-2": "transparent",
  "control-bg": c.card, // search and the pills in the top bar
  // cards on the home page
  card: c.card,
  "card-elevated": c.cardQuiet,
  "card-border": "var(--sf-border)",
  "card-border-strong": "var(--sf-border-strong)",
  "landing-fg": readable(c.text),
  "landing-fg-2": readable(c.textQuiet),
  // the label beside a menu icon
  "tooltip-bg": c.text,
  "tooltip-fg": readable(c.page),
  "tooltip-border": "transparent",
  // the menu on a phone or tablet, and the dim behind it
  scrim: "rgba(0, 0, 0, 0.5)",
  "scrim-backdrop": "none",
  "drawer-bg": c.card,
  "drawer-fg": c.text,
  "drawer-fg-muted": c.textQuiet,
  "drawer-ring": c.accent,
})

const frameShape: Record<string, Value> = {
  "font-shell": "var(--sf-font-sans)",
  "font-landing": "var(--sf-font-sans)",
  "topbar-h": "60px",
  "rail-w": "64px",
  "rail-w-expanded": "160px",
  "panel-w": "280px",
  "well-gap": "10px",
  "well-radius": "var(--sf-radius-surface)",
  "hnav-item-h": "36px",
  "hnav-gap": "4px",
  "dot-grid": "24px",
  "shell-ease": "cubic-bezier(0.16, 1, 0.3, 1)",
}

// ── 5. Material: solid here. Glass is opacity below 1, a blur, and see-through colours for card and popup above ─────
const solid = { blur: 0 } // glass: { blur: 24, saturation: 1.6 }
const material: Material = {
  opacity: 1,
  surface: solid,
  roles: { chrome: solid, panel: solid, control: solid, scrim: solid },
  sheen: "none",
  highlight: "none",
  border: "var(--sf-border)",
}

export default defineSkin({
  id: "my-skin", // the same as this file's name
  label: "My skin",
  light: {
    props: { ...shape, ...look, ...colours(LIGHT), ...shadows(0.08) },
    shell: { ...frameShape, ...frame(LIGHT) },
    material,
  },
  dark: {
    // `look` again: dark may give the components another look
    props: { ...look, ...colours(DARK), ...shadows(0.4) },
    shell: frame(DARK),
  },
})
