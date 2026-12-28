/**
 * Light-mode tokens for the MailChimp "Lark" skin (ui-ux-7) — Lark's signature
 * look and this skin's default mode.
 *
 * Cream page canvas (ink-100), white elevated cards (neutral-50), near-black
 * ink text, teal-600 accent with white-equivalent foreground (teal-600 is dark,
 * so white text passes AA — see contrast assertion in tokens.test.ts), and an
 * accent-tinted focus ring (Lark `.input:focus { border-color: var(--accent) }`
 * — Lark focuses with the accent, NOT a dark border, which differs from the
 * superpower skin).
 *
 * Semantic keys mirror ui-v4 1:1 so every primitive resolves the same variable
 * names (zero undefined vars). `--color-*-bg-soft` are NOT defined here —
 * ui-v4's component CSS derives them via `color-mix(... var(--color-fg-*) ...)`,
 * which re-computes from these overridden `fg-*` values automatically.
 */

import { type Tokens } from '../../../aio2-ui-tokens-core/src/index.ts';

import { density, motion, radius, spacing, typography, zIndex } from './base.ts';
import {
  accentRamp,
  dangerRamp,
  infoRamp,
  inkRamp,
  neutralRamp,
  primaryRamp,
  secondaryRamp,
  successRamp,
  warningRamp,
} from './ramps.ts';

const semantic: Record<string, string> = {
  // Surfaces — cream canvas, white cards (Lark --canvas / --surface).
  'bg-canvas': 'var(--color-ink-50)', // cream-50 (#FCFAF6) — founder-chosen canvas (was cream-100 #F7F3EC)
  'bg-elev-1': 'var(--color-neutral-50)', // white card
  'bg-elev-2': 'var(--color-neutral-50)', // white
  'bg-panel': 'var(--color-neutral-50)', // white
  'bg-sunken': 'var(--color-ink-200)', // cream-200 (Lark --surface-sunken)

  // Text — Lark --text / --text-2 / --text-3.
  'fg-primary': 'var(--color-ink-900)',
  'fg-muted': 'var(--color-ink-700)',
  'fg-subtle': 'var(--color-ink-500)',
  'fg-faint': 'var(--color-ink-400)',
  'fg-inverse': 'var(--color-ink-100)',

  // Borders — Lark --border (cream-300) / --border-strong (ink-900); focus uses
  // the accent ring per Lark .input:focus border-color: var(--accent).
  'border-subtle': 'var(--color-ink-200)',
  'border-default': 'var(--color-ink-300)',
  'border-strong': 'var(--color-ink-900)',
  'border-focus': 'var(--color-accent-500)',

  // Accent — teal-600 brand (Lark --accent) with white-equivalent foreground
  // (teal-600 is dark → white text passes AA; Lark --accent-fg:#FFFFFF). No hex:
  // white is referenced via neutral-50.
  accent: 'var(--color-accent-500)',
  'accent-fg': 'var(--color-neutral-50)',
  'accent-ink': 'var(--color-ink-900)',

  // Chips / ring — Lark .tag (cream-200 sunken) + accent focus ring + soft glow.
  'chip-bg': 'var(--color-ink-200)',
  'chip-fg': 'var(--color-ink-900)',
  ring: 'var(--color-accent-500)',

  // Status foregrounds — darker step for AA on cream.
  'fg-success': 'var(--color-success-600)',
  'fg-warning': 'var(--color-warning-600)',
  'fg-danger': 'var(--color-danger-600)',
  'fg-info': 'var(--color-info-600)',
};

export const lightTokens: Tokens = {
  meta: {
    name: 'ui-ux-7',
    version: '0.0.0',
    supportedModes: ['light', 'dark'] as const,
    description: 'MailChimp Lark — light (warm cream + teal accent + serif display) tokens.',
  },
  color: {
    ramps: {
      primary: primaryRamp,
      secondary: secondaryRamp,
      accent: accentRamp,
      neutral: neutralRamp,
      ink: inkRamp,
      success: successRamp,
      warning: warningRamp,
      danger: dangerRamp,
      info: infoRamp,
    },
    semantic,
  },
  typography,
  spacing,
  radius,
  // Warm-toned shadows (Lark --shadow-1..3 + extended xl/2xl). OKLCH so the
  // hex/rgb ban passes; warm tint via ink-900 OKLCH (oklch(0.2335 0.0144
  // 188.618), the converter's output for Lark's #16201F ink-900 shadow color)
  // instead of pure black. Light shadows for the cream/paper canvas.
  shadow: {
    sm: '0 1px 2px oklch(0.2335 0.0144 188.618 / 0.05), 0 1px 1px oklch(0.2335 0.0144 188.618 / 0.03)',
    md: '0 10px 30px -10px oklch(0.2335 0.0144 188.618 / 0.14), 0 3px 8px -3px oklch(0.2335 0.0144 188.618 / 0.07)',
    lg: '0 24px 60px -18px oklch(0.2335 0.0144 188.618 / 0.22), 0 8px 18px -8px oklch(0.2335 0.0144 188.618 / 0.1)',
    xl: '0 32px 80px -16px oklch(0.2335 0.0144 188.618 / 0.24)',
    '2xl': '0 48px 120px -24px oklch(0.2335 0.0144 188.618 / 0.28)',
  },
  motion,
  zIndex,
  density,
};
