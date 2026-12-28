/**
 * Ramps for the ui-v4 (candidate C) skins.
 *
 * ui-tokens-core's schema requires nine 11-step ramps per token set, and ui-v4
 * semantics may only REFERENCE ramp steps (`var(--color-ink-900)`), never hold
 * a colour. A design source with flat semantic colours (WebAlly, hybrid-ui)
 * therefore has to be laid out on ramps: every colour a semantic alias or a
 * ui-v4 component needs is pinned, exactly, at a step ("anchor"); steps the
 * source does not define are filled by interpolation in OKLCH between the
 * neighbouring anchors, or — beyond the outermost anchor — towards the
 * engine's own `generateRamp` end lightness (0.985 / 0.12) with the anchor's
 * hue and chroma held (aio2's ui-ux-7 and warm-cream skins use the same
 * technique). Filled steps are reported as "generated" in the provenance.
 */
import { RAMP_STEPS, clampToSrgbGamut, generateRamp, makeOKLCH, type OklchRamp, type RampStep } from '../../aio2-ui-tokens-core/src/index.ts';

import { parseOklch, toOklch } from './color.ts';

export interface BuiltRamp {
  readonly ramp: OklchRamp;
  /** Steps whose value comes from the design source (step → source label). */
  readonly anchors: Partial<Record<RampStep, string>>;
  /** Steps filled by interpolation / the engine's end lightness. */
  readonly generated: RampStep[];
}

const fmt = (x: number, d = 4): string => (Math.round(x * 10 ** d) / 10 ** d).toString();
const css = (L: number, C: number, H: number, A: number): string => {
  const g = clampToSrgbGamut(makeOKLCH(L, C, H));
  const core = `oklch(${fmt(g.L)} ${fmt(g.C)} ${fmt(g.C === 0 ? 0 : g.H, 2)}`;
  return A < 1 ? `${core} / ${fmt(A)})` : `${core})`;
};

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
const lerpHue = (a: number, b: number, t: number): number => {
  const d = ((b - a + 540) % 360) - 180;
  return (a + d * t + 360) % 360;
};

/** The engine's lightness window for an 11-step ramp (generateRamp's first and last step). */
const engineEnds = (anchor: string): { light: number; dark: number } => {
  const { L, C, H } = parseOklch(anchor);
  const r = generateRamp({ baseOKLCH: { L, C, H } });
  return { light: r[0]!.L, dark: r[r.length - 1]!.L };
};

/**
 * Build a ramp from anchors. Anchor values may be hex, rgb() or oklch() —
 * converted exactly with `toOklch`. Labels document where each came from.
 */
export const rampFromSource = (anchors: Partial<Record<RampStep, readonly [value: string, label: string]>>): BuiltRamp => {
  const pinned = RAMP_STEPS.map((s) => (anchors[s] ? toOklch(anchors[s]![0]) : null));
  const idx = pinned.map((v, i) => (v ? i : -1)).filter((i) => i >= 0);
  if (idx.length === 0) throw new Error('rampFromSource: at least one anchor is required');
  const out: string[] = [];
  const generated: RampStep[] = [];
  for (let i = 0; i < RAMP_STEPS.length; i += 1) {
    const p = pinned[i];
    if (p) {
      out.push(p);
      continue;
    }
    generated.push(RAMP_STEPS[i]!);
    const before = idx.filter((j) => j < i).pop();
    const after = idx.find((j) => j > i);
    if (before !== undefined && after !== undefined) {
      const a = parseOklch(pinned[before]!);
      const b = parseOklch(pinned[after]!);
      const t = (i - before) / (after - before);
      const H = a.C === 0 ? b.H : b.C === 0 ? a.H : lerpHue(a.H, b.H, t);
      out.push(css(lerp(a.L, b.L, t), lerp(a.C, b.C, t), H, lerp(a.A, b.A, t)));
    } else {
      const edge = (before ?? after)!;
      const e = parseOklch(pinned[edge]!);
      const ends = engineEnds(pinned[edge]!);
      const target = before === undefined ? Math.max(ends.light, e.L) : Math.min(ends.dark, e.L);
      const span = before === undefined ? edge : RAMP_STEPS.length - 1 - edge;
      const t = before === undefined ? (edge - i) / span : (i - edge) / span;
      out.push(css(lerp(e.L, target, t), e.C, e.H, e.A));
    }
  }
  const ramp = Object.fromEntries(RAMP_STEPS.map((s, i) => [s, out[i]!])) as OklchRamp;
  const labels = Object.fromEntries(
    Object.entries(anchors).map(([s, v]) => [s, v![1]]),
  ) as Partial<Record<RampStep, string>>;
  return { ramp, anchors: labels, generated };
};
