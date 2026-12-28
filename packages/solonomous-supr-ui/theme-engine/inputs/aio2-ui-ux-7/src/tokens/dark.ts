/**
 * Dark-mode tokens for the MailChimp "Lark" skin (ui-ux-7).
 *
 * Lark is light-first and ships no dark palette, so this is a derived dark
 * variant in the same warm family: ink-950 canvas, warm-ink surface elevation,
 * cream text (ink-50), the teal accent kept, accent-400 focus ring for
 * visibility on dark. Default mode is light (see `light.ts`); dark is the
 * alternate the existing theme toggle flips to.
 *
 * Semantic keys mirror ui-v4 1:1 (zero undefined vars). `--color-*-bg-soft`
 * derive from these `fg-*` values via ui-v4's component-CSS `color-mix`.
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
  // Surfaces — warm-ink dark.
  'bg-canvas': 'var(--color-ink-950)',
  'bg-elev-1': 'var(--color-ink-800)',
  'bg-elev-2': 'var(--color-ink-700)',
  'bg-panel': 'var(--color-ink-900)',
  'bg-sunken': 'var(--color-ink-950)',

  // Text — cream on dark.
  'fg-primary': 'var(--color-ink-50)',
  'fg-muted': 'var(--color-ink-300)',
  'fg-subtle': 'var(--color-ink-400)',
  'fg-faint': 'var(--color-ink-500)',
  'fg-inverse': 'var(--color-ink-950)',

  // Borders.
  'border-subtle': 'var(--color-ink-800)',
  'border-default': 'var(--color-ink-700)',
  'border-strong': 'var(--color-ink-600)',
  'border-focus': 'var(--color-accent-400)',

  // Accent — teal-600 kept; white-equivalent foreground (teal-600 is dark in
  // both modes, so white text passes AA in dark too). No hex: white via neutral-50.
  accent: 'var(--color-accent-500)',
  'accent-fg': 'var(--color-neutral-50)',
  'accent-ink': 'var(--color-ink-50)',

  // Chips / ring.
  'chip-bg': 'var(--color-ink-800)',
  'chip-fg': 'var(--color-ink-50)',
  ring: 'var(--color-accent-400)',

  // Status foregrounds — lighter step for AA on dark.
  'fg-success': 'var(--color-success-400)',
  'fg-warning': 'var(--color-warning-400)',
  'fg-danger': 'var(--color-danger-400)',
  'fg-info': 'var(--color-info-400)',
};

export const darkTokens: Tokens = {
  meta: {
    name: 'ui-ux-7',
    version: '0.0.0',
    supportedModes: ['light', 'dark'] as const,
    description: 'MailChimp Lark — dark (warm-ink + teal accent) tokens.',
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
  // Deeper shadows for dark backdrops (warm-tinted, OKLCH).
  shadow: {
    sm: '0 1px 2px oklch(0 0 0 / 0.4)',
    md: '0 6px 24px oklch(0 0 0 / 0.45)',
    lg: '0 24px 60px oklch(0 0 0 / 0.55)',
    xl: '0 32px 80px oklch(0 0 0 / 0.6)',
    '2xl': '0 48px 120px oklch(0 0 0 / 0.65)',
  },
  motion,
  zIndex,
  density,
};
