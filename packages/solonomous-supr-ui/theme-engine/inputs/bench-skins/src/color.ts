/**
 * Colour conversion for skin sources.
 *
 * ui-tokens-core ships OKLCH → linear sRGB (`oklchToLinearSrgb`, Ottosson's
 * reference matrices) but not the inverse. Skin sources are written in the
 * design source's own notation (hex, rgb() with alpha, oklch()), so this
 * module adds the inverse (sRGB → OKLab → OKLCH, the same reference matrices)
 * and PROVES every conversion with the engine's own forward function: a hex
 * value is accepted only if the OKLCH string it produces maps back, through
 * `oklchToLinearSrgb`, to exactly the same 8-bit hex. The precision is raised
 * per colour until that holds, so no colour is approximated.
 */
import { WCAGContrastRatio, makeOKLCH, oklchToLinearSrgb, type OKLCHColor } from '../../aio2-ui-tokens-core/src/index.ts';

export interface Rgba {
  readonly r: number; // 0..255 (gamma-encoded sRGB)
  readonly g: number;
  readonly b: number;
  readonly a: number; // 0..1
}

const toLinear = (c: number): number => {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
};

const toGamma = (v: number): number => {
  const c = v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055;
  return Math.min(255, Math.max(0, Math.round(c * 255)));
};

const toGammaFloat = (v: number): number => {
  const c = v <= 0.0031308 ? 12.92 * v : 1.055 * Math.max(v, 0) ** (1 / 2.4) - 0.055;
  return Math.min(1, Math.max(0, c));
};

/** sRGB (0..255) → OKLCH numbers. Inverse of the engine's `oklchToLinearSrgb`. */
export const srgbToOklch = (r: number, g: number, b: number): { L: number; C: number; H: number } => {
  const lr = toLinear(r);
  const lg = toLinear(g);
  const lb = toLinear(b);
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const C = Math.sqrt(A * A + B * B);
  let H = (Math.atan2(B, A) * 180) / Math.PI;
  if (H < 0) H += 360;
  return { L, C, H };
};

/** OKLCH numbers → 8-bit sRGB through the ENGINE's forward conversion. */
export const oklchToSrgb8 = (L: number, C: number, H: number): { r: number; g: number; b: number } => {
  const { r, g, b } = oklchToLinearSrgb(L, C, H);
  return { r: toGamma(r), g: toGamma(g), b: toGamma(b) };
};

const fmt = (n: number, digits: number): string => {
  const f = 10 ** digits;
  const v = Math.round(n * f) / f;
  return Object.is(v, -0) ? '0' : v.toString();
};

export const formatOklch = (L: number, C: number, H: number, A: number | undefined, digits: number): string => {
  const achromatic = Number(fmt(C, digits)) === 0;
  const core = `oklch(${fmt(L, digits)} ${achromatic ? '0' : fmt(C, digits)} ${achromatic ? '0' : fmt(H, Math.max(digits - 1, 2))}`;
  return A !== undefined && A < 1 ? `${core} / ${fmt(A, 4)})` : `${core})`;
};

export const parseHex = (hex: string): Rgba => {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(hex.trim());
  if (!m) throw new Error(`not a hex colour: ${hex}`);
  let h = m[1]!;
  if (h.length === 3) h = [...h].map((c) => c + c).join('');
  const n = (i: number): number => parseInt(h.slice(i, i + 2), 16);
  return { r: n(0), g: n(2), b: n(4), a: h.length === 8 ? n(6) / 255 : 1 };
};

export const toHex = (r: number, g: number, b: number): string =>
  `#${[r, g, b].map((c) => c.toString(16).padStart(2, '0')).join('')}`;

/** Parse `rgb(255 255 255 / 0.62)` / `rgba(0,0,0,.1)` (the forms the sources use). */
export const parseRgb = (value: string): Rgba => {
  const m = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)\s*(?:[,/]\s*([\d.]+%?))?\s*\)$/i.exec(value.trim());
  if (!m) throw new Error(`not an rgb() colour: ${value}`);
  const alpha = m[4] === undefined ? 1 : m[4].endsWith('%') ? Number(m[4].slice(0, -1)) / 100 : Number(m[4]);
  return { r: Number(m[1]), g: Number(m[2]), b: Number(m[3]), a: alpha };
};

export interface Converted {
  /** Canonical OKLCH literal (validated by the engine's OKLCH_REGEX downstream). */
  readonly oklch: string;
  /** Digits of precision needed for an exact 8-bit round trip. */
  readonly digits: number;
}

/**
 * Convert an 8-bit sRGB colour to the shortest OKLCH literal that maps back to
 * the same 8-bit value through the engine's `oklchToLinearSrgb`. Throws if no
 * precision up to 8 digits round-trips (never observed; the guard is the point).
 */
export const rgbaToOklchExact = ({ r, g, b, a }: Rgba): Converted => {
  const { L, C, H } = srgbToOklch(r, g, b);
  for (let digits = 3; digits <= 8; digits += 1) {
    const Lr = Number(fmt(L, digits));
    const Cr = Number(fmt(C, digits)) === 0 ? 0 : Number(fmt(C, digits));
    const Hr = Cr === 0 ? 0 : Number(fmt(H, Math.max(digits - 1, 2)));
    const back = oklchToSrgb8(Lr, Cr, Hr);
    if (back.r === r && back.g === g && back.b === b) {
      return { oklch: formatOklch(L, C, H, a, digits), digits };
    }
  }
  throw new Error(`no OKLCH precision round-trips ${toHex(r, g, b)}`);
};

export const hexToOklch = (hex: string): string => rgbaToOklchExact(parseHex(hex)).oklch;
export const rgbToOklch = (rgb: string): string => rgbaToOklchExact(parseRgb(rgb)).oklch;

// ---------------------------------------------------------------------------
// OKLCH literals
// ---------------------------------------------------------------------------

const OKLCH_ANY = /^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)\s*(?:\/\s*([\d.]+)(%?))?\s*\)$/;

export interface Oklch {
  readonly L: number;
  readonly C: number;
  readonly H: number;
  readonly A: number;
}

/** Parse an oklch() literal, accepting the `L%` and `/ A%` forms the sources use. */
export const parseOklch = (value: string): Oklch => {
  const m = OKLCH_ANY.exec(value.trim());
  if (!m) throw new Error(`not an oklch() colour: ${value}`);
  const L = m[2] === '%' ? Number(m[1]) / 100 : Number(m[1]);
  const A = m[5] === undefined ? 1 : m[6] === '%' ? Number(m[5]) / 100 : Number(m[5]);
  return { L, C: Number(m[3]), H: Number(m[4]), A };
};

/** Re-serialise an oklch() literal in the engine's grammar (no `%`), value unchanged. */
export const normaliseOklch = (value: string): string => {
  const { L, C, H, A } = parseOklch(value);
  const n = (x: number): string => Number(x.toPrecision(12)).toString();
  const core = `oklch(${n(L)} ${n(C)} ${n(H)}`;
  return A < 1 ? `${core} / ${n(A)})` : `${core})`;
};

/** Any colour notation used by the sources → canonical OKLCH literal. */
export const toOklch = (value: string): string => {
  const v = value.trim();
  if (v.startsWith('#')) return hexToOklch(v);
  if (/^rgba?\(/i.test(v)) return rgbToOklch(v);
  if (v.startsWith('oklch(')) return normaliseOklch(v);
  throw new Error(`unsupported colour notation: ${value}`);
};

export const oklchColor = (value: string): OKLCHColor => {
  const { L, C, H, A } = parseOklch(value);
  return A < 1 ? makeOKLCH(L, C, H, A) : makeOKLCH(L, C, H);
};

/** Gamma-encoded sRGB (0..1 floats) of an OKLCH literal, via the engine. */
const srgbFloat = (o: Oklch): { r: number; g: number; b: number } => {
  const { r, g, b } = oklchToLinearSrgb(o.L, o.C, o.H);
  return { r: toGammaFloat(r), g: toGammaFloat(g), b: toGammaFloat(b) };
};

/**
 * Composite a (possibly translucent) colour over an opaque backdrop, the way
 * browsers blend (gamma-encoded sRGB), and return the opaque OKLCH result.
 * Needed because WCAG contrast is only defined for opaque colours.
 */
export const compositeOver = (top: string, backdrop: string): string => {
  const t = parseOklch(top);
  const b = parseOklch(backdrop);
  if (b.A < 1) throw new Error(`backdrop must be opaque: ${backdrop}`);
  if (t.A >= 1) return top;
  const ts = srgbFloat(t);
  const bs = srgbFloat(b);
  const mix = (x: number, y: number): number => Math.round((x * t.A + y * (1 - t.A)) * 255);
  return rgbaToOklchExact({ r: mix(ts.r, bs.r), g: mix(ts.g, bs.g), b: mix(ts.b, bs.b), a: 1 }).oklch;
};

/** WCAG 2.1 contrast of two OKLCH literals (engine's `WCAGContrastRatio`). */
export const contrast = (fg: string, bg: string): number => WCAGContrastRatio(oklchColor(fg), oklchColor(bg));

/** 8-bit hex of an opaque OKLCH literal through the engine (for reports and provenance checks). */
export const oklchToHex = (value: string): string => {
  const { L, C, H } = parseOklch(value);
  const { r, g, b } = oklchToSrgb8(L, C, H);
  return toHex(r, g, b);
};
