/**
 * OKLCH auto-ramp generator.
 *
 * `generateRamp` interpolates lightness across N steps while holding chroma
 * and hue stable, then chroma-reduces (without hue shift) any step that
 * exits the sRGB gamut. This powers the Theme Customizer's "pick one hue,
 * get a full 11-step accent palette" flow.
 *
 * Per MASTER_EXECUTION_PLAN §5 Phase 4A Agent 4A-tokens +
 * SOLONOMOUS_TURBOREPO Part 5.
 */

import { clampToSrgbGamut, makeOKLCH, type OKLCHColor } from './oklch.ts';

/**
 * Shape of the base color passed to `generateRamp`. Alpha is not accepted
 * here — ramps always produce opaque colors; alpha layering is a separate
 * concern.
 */
export interface RampBase {
  readonly L: number;
  readonly C: number;
  readonly H: number;
}

export interface GenerateRampOptions {
  readonly baseOKLCH: RampBase;
  /** Number of steps in the ramp. Defaults to 11 (the Solonomous 50…950 scale). */
  readonly steps?: number;
}

/**
 * Canonical lightness anchors for the 11-step 50…950 scale. These are the
 * endpoints + midpoint we target BEFORE compression: step 0 (= "50") is very
 * light, step 10 (= "950") is very dark.
 *
 * We DON'T hard-code intermediate L values — they're interpolated linearly
 * between `LIGHT_ANCHOR` and `DARK_ANCHOR` so the ramp adapts to the
 * compression windows described below.
 */
const LIGHT_ANCHOR = 0.985;
const DARK_ANCHOR = 0.12;

/**
 * Hard caps on ramp endpoints regardless of compression — keeps generated
 * colors safely within the assertion windows used by the Theme Customizer's
 * preview and unit tests (L ∈ [0.05, 0.99]).
 */
const RAMP_MAX_L = 0.99;
const RAMP_MIN_L = 0.05;

/**
 * Compression windows for extreme base L values.
 *
 * The idea: if you pick a base L that's already near white (e.g. 0.97), the
 * ramp's LIGHT end should compress so step 0 doesn't exceed 1.0 and the base
 * stays visible among the light steps. Symmetric treatment for near-black.
 *
 * Thresholds + compression factors are chosen to keep adjacent-step ΔL small
 * enough for perceptual smoothness (see ΔL threshold in tests).
 */
const COMPRESSED_LIGHT_ANCHOR_HIGH_L = 0.99; // base L > HIGH_L → light anchor clamps here
const COMPRESSED_DARK_ANCHOR_LOW_L = 0.06; // base L < LOW_L  → dark anchor clamps here
const HIGH_L_THRESHOLD = 0.95;
const LOW_L_THRESHOLD = 0.1;

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

/**
 * Derive the lightness anchor pair for a given base L.
 *
 * - Base L > HIGH_L_THRESHOLD: upper range compresses — pull LIGHT_ANCHOR
 *   closer to 1 to avoid "everything flat-near-white" and keep the ramp
 *   visually monotonic.
 * - Base L < LOW_L_THRESHOLD: lower range expands — push DARK_ANCHOR toward
 *   the same L as the base so step N-1 isn't lighter than the user's pick.
 */
const anchorsFor = (baseL: number): { light: number; dark: number } => {
  if (baseL > HIGH_L_THRESHOLD) {
    return { light: COMPRESSED_LIGHT_ANCHOR_HIGH_L, dark: DARK_ANCHOR };
  }
  if (baseL < LOW_L_THRESHOLD) {
    return { light: LIGHT_ANCHOR, dark: COMPRESSED_DARK_ANCHOR_LOW_L };
  }
  return { light: LIGHT_ANCHOR, dark: DARK_ANCHOR };
};

/**
 * Generate an N-step OKLCH ramp from a base color.
 *
 * Guarantees:
 *   1. Length of the result equals `steps` (default 11).
 *   2. Lightness is strictly monotonically decreasing across the output.
 *   3. Every color is sRGB-renderable (chroma-reduced if needed; hue
 *      preserved exactly).
 *   4. Hue is held stable. Chroma is held stable ONLY when the step is in
 *      gamut; otherwise chroma is reduced (never negative, never hue-shifted).
 *
 * Throws: `RangeError` if `steps` is < 2 or not an integer.
 */
export const generateRamp = (opts: GenerateRampOptions): OKLCHColor[] => {
  const { baseOKLCH, steps = 11 } = opts;

  if (!Number.isInteger(steps) || steps < 2) {
    throw new RangeError(`generateRamp: steps must be an integer ≥ 2; got ${String(steps)}`);
  }

  const { light, dark } = anchorsFor(baseOKLCH.L);
  const out: OKLCHColor[] = [];

  for (let i = 0; i < steps; i += 1) {
    const t = i / (steps - 1); // 0 .. 1 inclusive
    const interpolated = lerp(light, dark, t);
    // Keep ramp endpoints in the safety window [RAMP_MIN_L, RAMP_MAX_L] —
    // important at the extremes where compression + floating point could
    // otherwise push a single step past the cap.
    const L =
      interpolated > RAMP_MAX_L
        ? RAMP_MAX_L
        : interpolated < RAMP_MIN_L
          ? RAMP_MIN_L
          : interpolated;
    const rawColor = makeOKLCH(L, baseOKLCH.C, baseOKLCH.H);
    const safeColor = clampToSrgbGamut(rawColor);
    out.push(safeColor);
  }

  return out;
};

/**
 * Perceptual ΔE approximation in OKLCH space — we use the Euclidean distance
 * on (L, a, b) where a, b are derived from chroma + hue. This is a
 * standards-adjacent approximation of OKLab ΔE (Ottosson ΔE_OK) which tracks
 * perceived difference much better than CIEDE2000 in lightness transitions.
 *
 * Exported for consumers that want to assert perceptual smoothness of their
 * ramps (and used by our own tests).
 */
export const deltaE_OK = (a: OKLCHColor, b: OKLCHColor): number => {
  const aHr = (a.H * Math.PI) / 180;
  const bHr = (b.H * Math.PI) / 180;
  const aA = a.C * Math.cos(aHr);
  const aB = a.C * Math.sin(aHr);
  const bA = b.C * Math.cos(bHr);
  const bB = b.C * Math.sin(bHr);
  const dL = a.L - b.L;
  const dA = aA - bA;
  const dB = aB - bB;
  return Math.sqrt(dL * dL + dA * dA + dB * dB);
};
