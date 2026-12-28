/**
 * Minimal in-tree OKLCH ↔ linear-sRGB converter.
 *
 * Tier-0 discipline (no external color deps). We implement only the subset we
 * need: OKLCH → linear sRGB, linear sRGB → OKLCH, and a sRGB-gamut check.
 *
 * References:
 *   - OKLab/OKLCH spec: https://bottosson.github.io/posts/oklab/
 *   - WCAG 2.1 relative-luminance formula (§1.4.3).
 *
 * All values operate on unit-range numbers. Output `cssString` reproduces a
 * CSS Color 4 `oklch(L C H)` / `oklch(L C H / A)` literal so it flows back
 * into the existing `OklchSchema` regex without translation.
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/**
 * OKLCH coordinate triple.
 *
 * - `L` — lightness in [0, 1] (0 = pure black, 1 = pure white as per OKLab).
 * - `C` — chroma in [0, ~0.4]; practical sRGB ceiling is well below 0.4.
 * - `H` — hue in degrees, [0, 360). Values outside this range are wrapped.
 * - `A` — optional alpha in [0, 1]. `undefined` means "opaque, omit `/ A`".
 */
export interface OKLCHColor {
  readonly L: number;
  readonly C: number;
  readonly H: number;
  readonly A?: number;
  /** Canonical `oklch(L C H)` or `oklch(L C H / A)` CSS literal. */
  readonly cssString: string;
}

// ---------------------------------------------------------------------------
// Numeric helpers
// ---------------------------------------------------------------------------

const clamp = (x: number, lo: number, hi: number): number => (x < lo ? lo : x > hi ? hi : x);

const wrapHue = (h: number): number => {
  const mod = ((h % 360) + 360) % 360;
  return mod;
};

/**
 * Format a number with sensible precision for CSS output. Keeps up to 4
 * fractional digits but trims trailing zeros.
 */
const fmtNumber = (n: number): string => {
  if (!Number.isFinite(n)) return '0';
  const rounded = Math.round(n * 10000) / 10000;
  // `.toString()` already strips trailing zeros for ordinary floats.
  return rounded.toString();
};

/**
 * Build the canonical CSS string for an OKLCH triple. Alpha is only appended
 * when it is < 1 (treating `undefined` as opaque).
 */
export const formatOklchCss = (L: number, C: number, H: number, A?: number): string => {
  const core = `oklch(${fmtNumber(L)} ${fmtNumber(C)} ${fmtNumber(H)}`;
  if (A !== undefined && A < 1) {
    return `${core} / ${fmtNumber(A)})`;
  }
  return `${core})`;
};

/**
 * Build an `OKLCHColor` from raw L/C/H (and optional alpha).
 *
 * Inputs are clamped to [0, 1] for L, [0, 0.4] for C, and hue is wrapped into
 * [0, 360). This is the only place we attach `cssString` — every other
 * factory in this package must route through it.
 */
export const makeOKLCH = (L: number, C: number, H: number, A?: number): OKLCHColor => {
  const Lc = clamp(L, 0, 1);
  const Cc = clamp(C, 0, 0.4);
  const Hc = wrapHue(H);
  if (A !== undefined) {
    const Ac = clamp(A, 0, 1);
    return { L: Lc, C: Cc, H: Hc, A: Ac, cssString: formatOklchCss(Lc, Cc, Hc, Ac) };
  }
  return { L: Lc, C: Cc, H: Hc, cssString: formatOklchCss(Lc, Cc, Hc) };
};

// ---------------------------------------------------------------------------
// OKLCH → linear sRGB
// ---------------------------------------------------------------------------

/**
 * Convert OKLCH (L, C, H° in degrees) to linear sRGB. Result components may
 * fall outside [0, 1] when the input is outside the sRGB gamut — callers
 * must check with `isSrgbGamut`.
 *
 * Algorithm from Björn Ottosson's reference:
 *   OKLCH → OKLab → LMS^3 → LMS → linear sRGB
 */
export const oklchToLinearSrgb = (
  L: number,
  C: number,
  H: number,
): {
  r: number;
  g: number;
  b: number;
} => {
  const Hr = (H * Math.PI) / 180;
  const a = C * Math.cos(Hr);
  const b = C * Math.sin(Hr);

  // OKLab → LMS^(1/3)
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;

  // Cube to get LMS
  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;

  // LMS → linear sRGB (matrix from Ottosson's reference)
  const r = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  const g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  const bl = -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s;
  return { r, g, b: bl };
};

// ---------------------------------------------------------------------------
// Linear sRGB → WCAG relative luminance
// ---------------------------------------------------------------------------

/**
 * WCAG 2.1 relative luminance of a linear-sRGB triple. Components are clamped
 * to [0, 1] first — out-of-gamut inputs would otherwise produce nonsense.
 *
 * Y = 0.2126 R + 0.7152 G + 0.0722 B
 */
export const linearSrgbToWcagLuminance = (r: number, g: number, b: number): number => {
  const rc = clamp(r, 0, 1);
  const gc = clamp(g, 0, 1);
  const bc = clamp(b, 0, 1);
  return 0.2126 * rc + 0.7152 * gc + 0.0722 * bc;
};

// ---------------------------------------------------------------------------
// sRGB-gamut check
// ---------------------------------------------------------------------------

const SRGB_EPSILON = 1e-4;

/**
 * Whether the given OKLCH coordinates map INTO the sRGB gamut (no component
 * outside [0, 1] beyond a small floating-point tolerance).
 *
 * Not a perceptual check; purely channel-range.
 */
export const isSrgbGamut = (L: number, C: number, H: number): boolean => {
  const { r, g, b } = oklchToLinearSrgb(L, C, H);
  return (
    r >= -SRGB_EPSILON &&
    r <= 1 + SRGB_EPSILON &&
    g >= -SRGB_EPSILON &&
    g <= 1 + SRGB_EPSILON &&
    b >= -SRGB_EPSILON &&
    b <= 1 + SRGB_EPSILON
  );
};

/**
 * Find the maximum chroma value (≤ the input `C`) that stays inside the sRGB
 * gamut at the given `L` and `H`. Uses binary search against `isSrgbGamut`
 * because there's no closed-form sRGB-gamut boundary in OKLCH space.
 *
 * We DO NOT shift hue — that would change perceived color. Only chroma
 * compresses. Lightness is also preserved.
 *
 * Precision: 12 binary-search iterations (≈ 0.0001 resolution) is ample for
 * 8-bit display output (~0.004 per channel step).
 */
export const maxSrgbChroma = (L: number, H: number, cHint = 0.4): number => {
  // If zero chroma doesn't fit (extreme L), nothing will.
  if (!isSrgbGamut(L, 0, H)) return 0;
  // If the hint already fits, no search needed.
  if (isSrgbGamut(L, cHint, H)) return cHint;

  let lo = 0;
  let hi = cHint;
  for (let i = 0; i < 20; i += 1) {
    const mid = (lo + hi) / 2;
    if (isSrgbGamut(L, mid, H)) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return lo;
};

/**
 * Return an `OKLCHColor` guaranteed to sit inside the sRGB gamut (subject to
 * `SRGB_EPSILON`). If the input is already in gamut, returned as-is; if not,
 * chroma is reduced (hue preserved).
 */
export const clampToSrgbGamut = (color: OKLCHColor): OKLCHColor => {
  if (isSrgbGamut(color.L, color.C, color.H)) return color;
  const safeC = maxSrgbChroma(color.L, color.H, color.C);
  return makeOKLCH(color.L, safeC, color.H, color.A);
};
