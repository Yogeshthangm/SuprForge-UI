/**
 * Named-constant scales for density, motion, and zIndex.
 *
 * Per the Phase 4A spec (MASTER_EXECUTION_PLAN §5) these banks are exported
 * so downstream packages (Theme Customizer, new themes, tests) can import
 * stable names instead of magic numbers.
 *
 * Important: the root `TokenSchema` keeps `zIndex` / `motion` as open
 * records (see `schema.ts`) for two reasons:
 *   1. `@solonomous/ui-v4` already ships with its own band layout that
 *      differs from the scales below (verified 2026-04-22; see build log).
 *   2. Recipe-specific themes may add intermediate steps without a schema
 *      migration.
 *
 * Consumers that WANT to enforce the Solonomous canonical scales can run
 * the paired `assert*` helpers below during their own build step.
 */

import type { Tokens } from './schema.ts';

// ---------------------------------------------------------------------------
// Density — 3 modes
// ---------------------------------------------------------------------------

/**
 * Density-mode key. These are the canonical three settings exposed in the
 * Theme Customizer's Density control (per MASTER_EXECUTION_PLAN §5 Phase 4A).
 */
export const DENSITY_MODES = ['compact', 'comfortable', 'spacious'] as const;
export type DensityModeKey = (typeof DENSITY_MODES)[number];

/**
 * Extended density entry with the multipliers a themed component needs to
 * compute its spacing, type rhythm, and row heights. All values are
 * dimensionless multipliers applied to the `spacing` / `lineHeight` /
 * per-component row-height tokens.
 *
 * `DensityEntrySchema` (schema.ts) only requires `spacingScale` and
 * `fontSizeScale`; the extended fields below are the Phase-4A completeness
 * shape used by themes. ui-v4's existing density entries remain valid
 * — they just don't populate the extended fields.
 */
export interface DensityModeSpec {
  readonly spacingScale: number;
  readonly fontSizeScale: number;
  readonly lineHeightScale: number;
  readonly rowHeightScale: number;
}

/**
 * Canonical density bank matching the Theme Customizer's 3-mode scale.
 *
 * Numbers are the reference values used by ui-v4 today (spacing +
 * fontSize) extended with line-height + row-height multipliers.
 */
export const DENSITY_MODE_SPECS: Readonly<Record<DensityModeKey, DensityModeSpec>> = {
  compact: {
    spacingScale: 0.85,
    fontSizeScale: 0.94,
    lineHeightScale: 0.92,
    rowHeightScale: 0.85,
  },
  comfortable: {
    spacingScale: 1.0,
    fontSizeScale: 1.0,
    lineHeightScale: 1.0,
    rowHeightScale: 1.0,
  },
  spacious: {
    spacingScale: 1.15,
    fontSizeScale: 1.06,
    lineHeightScale: 1.12,
    rowHeightScale: 1.2,
  },
};

// ---------------------------------------------------------------------------
// Motion — curves + durations + reduced-motion variants
// ---------------------------------------------------------------------------

/**
 * Canonical easing curve bank. Names follow the Theme Customizer's motion
 * control dropdown. Values are `cubic-bezier(...)` CSS literals.
 *
 * Included per Phase 4A spec:
 *   - `easeOutQuart`     — classic "snappy decelerate" (shared with ui-v4).
 *   - `easeInOutExpo`    — dramatic accelerate-then-decelerate for hero motion.
 *   - `easeOutBounce`    — rubberband landing for drag-drop returns
 *                          (approximated with a two-segment bezier; true
 *                          bounce needs keyframes).
 *   - `easeLinear`       — explicit linear for progress indicators.
 */
export const MOTION_EASINGS = {
  easeOutQuart: 'cubic-bezier(0.25, 1, 0.5, 1)',
  easeInOutExpo: 'cubic-bezier(0.87, 0, 0.13, 1)',
  easeOutBounce: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
  easeLinear: 'linear',
} as const;

export type MotionEasingKey = keyof typeof MOTION_EASINGS;

/**
 * Canonical duration bank in milliseconds, emitted as CSS-ready strings.
 */
export const MOTION_DURATIONS = {
  fast: '120ms',
  base: '200ms',
  slow: '400ms',
} as const;

export type MotionDurationKey = keyof typeof MOTION_DURATIONS;

/**
 * Reduced-motion variants — used when `prefers-reduced-motion: reduce`.
 *
 * Pattern (matches WCAG Success Criterion 2.3.3):
 *   - Durations collapse to `1ms` so transitions are effectively instant
 *     but STILL exist (setting to `0` can break some CSS fallbacks that
 *     key off a non-zero transition-duration).
 *   - Easings collapse to linear — no perceptible curve at 1ms anyway, and
 *     it's the lowest-risk choice for users with vestibular sensitivity.
 */
export const MOTION_DURATIONS_REDUCED: Readonly<Record<MotionDurationKey, string>> = {
  fast: '1ms',
  base: '1ms',
  slow: '1ms',
};

export const MOTION_EASINGS_REDUCED: Readonly<Record<MotionEasingKey, string>> = {
  easeOutQuart: 'linear',
  easeInOutExpo: 'linear',
  easeOutBounce: 'linear',
  easeLinear: 'linear',
};

// ---------------------------------------------------------------------------
// zIndex — banded scale
// ---------------------------------------------------------------------------

/**
 * Canonical banded z-index scale.
 *
 * Intentionally wide gaps between bands so per-theme intermediate layers
 * (e.g. a `sticky` header) can live between bands without tripping the
 * cross-band invariants.
 *
 * Per MASTER_EXECUTION_PLAN §5 Phase 4A Agent 4A-tokens.
 */
export const Z_INDEX_SCALE = {
  base: 0,
  overlay: 10,
  dropdown: 100,
  modal: 1000,
  popover: 1100,
  toast: 1200,
  tooltip: 1300,
} as const;

export type ZIndexBandKey = keyof typeof Z_INDEX_SCALE;

// ---------------------------------------------------------------------------
// Validation helpers (opt-in)
// ---------------------------------------------------------------------------

/**
 * Assert that a token set's zIndex record uses non-negative integers, with
 * every value above `base` (0) at least 10 — discourages `z-index: 5` style
 * magic numbers per the Phase-4A "all above-base uses these keys" rule.
 *
 * Does NOT force the exact canonical keys (see module docblock).
 *
 * Returns a list of human-readable issue strings. Empty list = clean.
 */
export const assertZIndexBandsValid = (zIndex: Tokens['zIndex']): readonly string[] => {
  const issues: string[] = [];
  for (const [key, value] of Object.entries(zIndex)) {
    if (!Number.isInteger(value)) {
      issues.push(`zIndex.${key}: must be an integer; got ${String(value)}`);
      continue;
    }
    if (value < 0) {
      issues.push(`zIndex.${key}: must be ≥ 0; got ${String(value)}`);
      continue;
    }
    if (value > 0 && value < 10) {
      issues.push(`zIndex.${key}: values > 0 must be ≥ 10 (banded scale); got ${String(value)}`);
    }
  }
  return issues;
};

/**
 * Assert that a motion block declares at least `fast`, `base`, `slow`
 * duration keys AND all duration values are in `<n>ms` or `<n>s` form.
 * Returns issue strings (empty list = clean).
 */
export const assertMotionShapeValid = (motion: Tokens['motion']): readonly string[] => {
  const issues: string[] = [];
  for (const required of ['fast', 'base', 'slow'] as const) {
    if (motion.duration[required] === undefined) {
      issues.push(`motion.duration.${required}: required key missing`);
    }
  }
  const durationRe = /^-?\d+(\.\d+)?(ms|s)$/;
  for (const [key, value] of Object.entries(motion.duration)) {
    if (!durationRe.test(value)) {
      issues.push(`motion.duration.${key}: must match /\\d+(ms|s)/; got "${value}"`);
    }
  }
  return issues;
};
