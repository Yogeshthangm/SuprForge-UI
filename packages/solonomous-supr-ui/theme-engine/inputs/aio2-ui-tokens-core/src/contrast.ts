/**
 * WCAG 2.1 contrast-ratio helper for OKLCH inputs.
 *
 * Formula (WCAG §1.4.3):
 *
 *   ratio = (L1 + 0.05) / (L2 + 0.05)
 *
 * Where `L1` is the relative luminance of the lighter color and `L2` of the
 * darker. We convert OKLCH → linear sRGB → relative luminance, then apply
 * the formula with the lighter value in the numerator.
 *
 * The result is bounded to [1.0, 21.0] in theory (white vs. black). Out-of-
 * gamut inputs are clamped by `linearSrgbToWcagLuminance` so the return
 * remains a finite number.
 *
 * Used by:
 *   - The Theme Customizer's inline "AA / AAA / fail" badge.
 *   - Theme tests that assert electric-lime hits 4.5:1 on both surfaces.
 */
import { linearSrgbToWcagLuminance, oklchToLinearSrgb, type OKLCHColor } from './oklch.ts';

// WCAG 2.1 thresholds (re-exported so consumers can avoid magic numbers).
/** AA — normal text. */
export const WCAG_AA_NORMAL = 4.5;
/** AA — large text (≥ 18pt or ≥ 14pt bold). */
export const WCAG_AA_LARGE = 3.0;
/** AAA — normal text. */
export const WCAG_AAA_NORMAL = 7.0;
/** AAA — large text. */
export const WCAG_AAA_LARGE = 4.5;

const oklchToWcagLuminance = (c: OKLCHColor): number => {
  const { r, g, b } = oklchToLinearSrgb(c.L, c.C, c.H);
  return linearSrgbToWcagLuminance(r, g, b);
};

/**
 * Compute the WCAG contrast ratio between two OKLCH colors.
 *
 * Order-independent: swapping `fg` and `bg` returns the same ratio. Alpha
 * components on either color are IGNORED — WCAG contrast assumes opaque
 * comparison, which is the only defined mode in WCAG 2.1. If a consumer
 * needs to model translucent overlays, they must composite against a
 * known background first.
 */
export const WCAGContrastRatio = (fg: OKLCHColor, bg: OKLCHColor): number => {
  const Lfg = oklchToWcagLuminance(fg);
  const Lbg = oklchToWcagLuminance(bg);
  const L1 = Math.max(Lfg, Lbg);
  const L2 = Math.min(Lfg, Lbg);
  return (L1 + 0.05) / (L2 + 0.05);
};

/**
 * Named WCAG conformance levels for a ratio. Consumers use this for the
 * Customizer's inline badge + AA/AAA pill labels.
 */
export type WCAGGrade = 'fail' | 'aa-large' | 'aa' | 'aaa-large' | 'aaa';

/**
 * Resolve a numeric ratio to a `WCAGGrade`. Ordered strictly by threshold:
 * `aaa` > `aaa-large` > `aa` > `aa-large` > `fail`.
 *
 * Note WCAG 2.1's overlap: AAA-large (≥ 4.5) and AA (≥ 4.5) share the same
 * threshold; we return `aa` since that's the stricter interpretation for
 * body text, which is what the Customizer grades against.
 */
export const gradeContrast = (ratio: number): WCAGGrade => {
  if (ratio >= WCAG_AAA_NORMAL) return 'aaa';
  if (ratio >= WCAG_AA_NORMAL) return 'aa';
  if (ratio >= WCAG_AAA_LARGE) return 'aaa-large';
  if (ratio >= WCAG_AA_LARGE) return 'aa-large';
  return 'fail';
};
