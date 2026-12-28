/**
 * Base (mode-agnostic) tokens for the MailChimp "Lark" skin (ui-ux-7).
 *
 * These slices are shared between light + dark; only the per-mode semantic
 * aliases + shadows differ (see `light.ts` / `dark.ts`). Values are translated
 * from `design-systems/MailChimp Design System/Lark/lark.css` onto the
 * canonical token KEY names ui-v4 components already consume
 * (`--font-size-base`, `--radius-md`, `--easing-brand`, …) so re-binding them
 * re-skins every primitive with no component change.
 *
 * Spacing, zIndex and density are STRUCTURAL (not brand identity) and are kept
 * identical to ui-v4 / skin-superpower-warmcream so layout geometry and
 * stacking are unchanged.
 */

import type { Tokens } from '../../../aio2-ui-tokens-core/src/index.ts';

// ---------------------------------------------------------------------------
// Typography — Lark's signature: Hanken Grotesk (sans / body) + Newsreader
// (editorial serif display) + Geist Mono. The serif display is Lark's key
// identity differentiator vs the superpower skin's all-Geist look.
// ---------------------------------------------------------------------------

export const typography: Tokens['typography'] = {
  fontFamily: {
    sans: '"Hanken Grotesk", "Geist", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    serif: '"Newsreader", "Spectral", Georgia, serif',
    mono: '"Geist Mono", "Geist", ui-monospace, monospace',
    display: '"Newsreader", "Spectral", Georgia, serif', // Lark --font-display — editorial serif
    body: '"Hanken Grotesk", "Geist", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
  },
  // Canonical key names (xs..5xl) carrying Lark's editorial scale (base 16px).
  fontSize: {
    xs: '12px', // --fs-12 — micro labels / eyebrow
    sm: '14px', // --fs-14 — small UI
    base: '16px', // --fs-16 — body
    md: '16px',
    lg: '18px', // --fs-18 — lead body
    xl: '20px', // --fs-20 — small heading
    '2xl': '24px', // --fs-24 — h4
    '3xl': '30px', // --fs-30 — h3
    '4xl': '38px', // --fs-38 — h2
    '5xl': '48px', // --fs-48 — h1 / hero
  },
  fontWeight: {
    regular: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
    extrabold: 700, // Lark Hanken Grotesk tops out at 800 but display weight is 500; key kept at 700 for component parity
  },
  lineHeight: {
    tight: 1.04, // Lark .display line-height
    snug: 1.2, // headings
    normal: 1.5, // body
    relaxed: 1.6, // long-form
  },
  letterSpacing: {
    tight: '-0.01em', // Lark .display letter-spacing
    normal: '0em',
    wide: '0.02em',
    tracked: '0.08em', // Lark .eyebrow letter-spacing (uppercase caps)
  },
};

// ---------------------------------------------------------------------------
// Spacing — structural 4pt grid, identical to ui-v4 / skin-superpower-warmcream
// (geometry unchanged).
// ---------------------------------------------------------------------------

export const spacing: Record<string, string> = {
  '0': '0px',
  '1': '4px',
  '2': '8px',
  '3': '12px',
  '4': '16px',
  '5': '20px',
  '6': '24px',
  '8': '32px',
  '10': '40px',
  '12': '48px',
  '16': '64px',
  '20': '80px',
};

// ---------------------------------------------------------------------------
// Radii — Lark scale: xs4 sm6 md10 lg16 xl22 2xl28 pill. `md: 10px` is the
// default card/input radius (Lark --r-md), softer than the superpower 12px.
// ---------------------------------------------------------------------------

export const radius: Record<string, string> = {
  xs: '4px',
  sm: '6px', // --r-sm
  md: '10px', // --r-md — default card / input
  lg: '16px', // --r-lg
  xl: '22px', // --r-xl
  '2xl': '28px',
  pill: '999px', // --r-pill
  full: '9999px',
};

// ---------------------------------------------------------------------------
// Motion — Lark durations + ease-out signature. `--easing-brand` carries Lark's
// --ease so component transitions adopt the warm-editorial feel.
// ---------------------------------------------------------------------------

export const motion: Tokens['motion'] = {
  duration: {
    instant: '0ms',
    fast: '150ms',
    base: '220ms', // Lark --dur
    slow: '420ms',
    slower: '600ms',
  },
  easing: {
    linear: 'linear',
    in: 'cubic-bezier(0.65, 0, 0.35, 1)',
    out: 'cubic-bezier(0.22, 1, 0.36, 1)', // Lark --ease
    inOut: 'cubic-bezier(0.65, 0, 0.35, 1)',
    brand: 'cubic-bezier(0.22, 1, 0.36, 1)', // Lark signature ease-out
  },
};

// ---------------------------------------------------------------------------
// zIndex — structural stacking bands, identical to ui-v4 / skin-superpower-warmcream.
// ---------------------------------------------------------------------------

export const zIndex: Record<string, number> = {
  base: 0,
  elevated: 10,
  sticky: 40,
  dropdown: 1000,
  overlay: 1200,
  modal: 1300,
  popover: 1350,
  toast: 1400,
};

// ---------------------------------------------------------------------------
// Density — structural three-stop scale, identical to ui-v4 / skin-superpower-warmcream.
// ---------------------------------------------------------------------------

export const density: NonNullable<Tokens['density']> = {
  compact: { spacingScale: 0.85, fontSizeScale: 0.94 },
  comfortable: { spacingScale: 1.0, fontSizeScale: 1.0 },
  spacious: { spacingScale: 1.15, fontSizeScale: 1.06 },
};
