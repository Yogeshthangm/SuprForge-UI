/**
 * D9.5 — WCAG strict/soft enforcement split via `textPair`.
 *
 * A `TextPair` is a typed pairing of (foreground, background) OKLCH colors
 * with an enforced WCAG conformance level. Replaces the implicit
 * "accent-fg follows accent" convention with an explicit contract:
 *
 *   - `strict` pairs MUST hit WCAG AAA for normal text (7.0:1).
 *   - `soft`   pairs MUST hit WCAG AA  for normal text (4.5:1).
 *
 * Where the theme intends a pair to be readable for body text, declare it
 * `strict`; where the pair is for UI chrome / large text only, declare it
 * `soft`. The validator surfaces violations at theme-build time so the
 * regression is caught before CI bundles the theme.
 *
 * @module
 */

import { WCAGContrastRatio, WCAG_AAA_NORMAL, WCAG_AA_NORMAL, WCAG_AA_LARGE } from './contrast.ts';

import type { OKLCHColor } from './oklch.ts';

export type TextPairLevel = 'strict' | 'soft';
export type TextPairSize = 'normal' | 'large';

export interface TextPair {
  /** Stable id used for theme-pair lookup + violation reporting. */
  readonly id: string;
  /** Foreground (text) color. */
  readonly foreground: OKLCHColor;
  /** Background color the foreground sits on. */
  readonly background: OKLCHColor;
  /** `strict` = AAA, `soft` = AA. */
  readonly level: TextPairLevel;
  /** `normal` = body text (≤17pt), `large` = ≥18pt or ≥14pt bold. */
  readonly size: TextPairSize;
}

export interface TextPairViolation {
  readonly pair: TextPair;
  readonly ratio: number;
  readonly threshold: number;
  readonly message: string;
}

/**
 * Threshold table — picks the WCAG ratio a pair MUST clear. `strict + large`
 * is intentionally pinned to AAA-large (4.5) NOT AA (4.5) — they share the
 * numeric threshold per WCAG 2.1 §1.4.3, but documenting it as AAA keeps
 * the strict-vs-soft semantics consistent across pair sizes.
 */
function thresholdFor(level: TextPairLevel, size: TextPairSize): number {
  if (level === 'strict' && size === 'normal') return WCAG_AAA_NORMAL; // 7.0
  if (level === 'strict' && size === 'large') return WCAG_AA_NORMAL; // 4.5
  if (level === 'soft' && size === 'normal') return WCAG_AA_NORMAL; // 4.5
  return WCAG_AA_LARGE; // 3.0 — soft + large
}

/**
 * Validate a single `TextPair` against its declared level + size. Returns
 * `null` on pass; returns a `TextPairViolation` on fail.
 */
export function validateTextPair(pair: TextPair): TextPairViolation | null {
  const ratio = WCAGContrastRatio(pair.foreground, pair.background);
  const threshold = thresholdFor(pair.level, pair.size);
  if (ratio >= threshold) return null;
  return {
    pair,
    ratio,
    threshold,
    message: `TextPair '${pair.id}' (${pair.level}/${pair.size}) — ratio ${ratio.toFixed(2)}:1 < ${threshold}:1 threshold`,
  };
}

/**
 * Validate a collection of pairs at once; returns every violation. The
 * theme-build CI step calls this on the theme's pair catalog; any
 * non-empty return aborts the build.
 */
export function validateTextPairs(pairs: readonly TextPair[]): readonly TextPairViolation[] {
  const out: TextPairViolation[] = [];
  for (const p of pairs) {
    const v = validateTextPair(p);
    if (v !== null) out.push(v);
  }
  return out;
}

/**
 * Convenience constructor — declares a TextPair with `strict` level +
 * `normal` size as the default (the most common case: body text intent).
 */
export function defineTextPair(
  id: string,
  foreground: OKLCHColor,
  background: OKLCHColor,
  opts: { readonly level?: TextPairLevel; readonly size?: TextPairSize } = {},
): TextPair {
  return {
    id,
    foreground,
    background,
    level: opts.level ?? 'strict',
    size: opts.size ?? 'normal',
  };
}
