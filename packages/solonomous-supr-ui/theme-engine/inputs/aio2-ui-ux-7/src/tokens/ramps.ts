/**
 * OKLCH color ramps for the MailChimp "Lark" skin (ui-ux-7).
 *
 * Source of truth: `design-systems/MailChimp Design System/Lark/lark.css`
 * (hex). Every hex anchor below was converted to OKLCH with the project's own
 * converter — `@solonomous/ui-theme-studio` `hexToOklchString` (Björn Ottosson
 * OKLab reference matrices) — so the values match the design system exactly and
 * never store hex/rgb/hsl (the token invariant). The conversion math is inlined
 * here ONLY as documented intent in the comments; the literal `oklch(...)`
 * strings are the converter's verbatim output (4-digit rounding via
 * `formatOklchCss`).
 *
 * Lark is a warm, editorial, light-first palette (cream surfaces + dark ink
 * text + a teal brand accent + gold/ochre secondary). We compose it into the 9
 * canonical 11-step ramps `@solonomous/ui-tokens-core` requires:
 *
 *   - `ink`     — warm neutral, cream (light) → ink (dark). The workhorse ramp:
 *                 drives bg/fg/border semantics.
 *   - `neutral` — white card surface (50) → warm grey. `bg-elev-*` map here so
 *                 cards read as Lark's `--surface: #FFFFFF`.
 *   - `accent`/`primary` — the teal brand ramp. ramp-500 = teal-600 (#1F6661 =
 *                 Lark `--accent`); ramp-600 = teal-700 (#16504C = `--accent-hover`).
 *   - `secondary` — gold/ochre.
 *   - `success`/`warning`/`danger`/`info` — status ramps anchored at 500 on
 *     Lark's single semantic shade, lightness interpolated to bracket it (same
 *     technique ui-v4 + skin-superpower-warmcream use).
 *
 * Where Lark declares only a few stops we interpolate the missing steps in
 * OKLCH (lightness moves; hue is preserved, never shifted; chroma held near the
 * anchor) so the 11-step schema requirement is met without inventing new design
 * intent.
 */

import { RAMP_STEPS, type OklchRamp, type RampStep } from '../../../aio2-ui-tokens-core/src/index.ts';

// ---------------------------------------------------------------------------
// Primitive helper — mirrors ui-v4's ramps.ts so output formatting is identical.
// ---------------------------------------------------------------------------

const oklch = (l: number, c: number, h: number): string => {
  const round = (n: number, digits = 4): string => {
    const factor = 10 ** digits;
    return (Math.round(n * factor) / factor).toString();
  };
  return `oklch(${round(l)} ${round(c)} ${round(h, 2)})`;
};

export const rampFromAnchors = (
  anchors: Readonly<Record<RampStep, { l: number; c: number; h: number }>>,
): OklchRamp => {
  const entries = RAMP_STEPS.map((step) => {
    const anchor = anchors[step];
    return [step, oklch(anchor.l, anchor.c, anchor.h)] as const;
  });
  return Object.fromEntries(entries) as OklchRamp;
};

// ---------------------------------------------------------------------------
// Ink — warm neutral. cream-50..300 (light surfaces) + ink-400..900 (text).
// Anchors converted from Lark #FCFAF6 / #F7F3EC / #F1EBE0 / #E7DECF / #97A09D /
// #6B7572 / #4A5654 / #2E3B39 / #1F2C2A / #16201F; 950 extends below ink-900
// (lightness lowered, hue/chroma of ink-900 preserved).
// ---------------------------------------------------------------------------

export const inkRamp: OklchRamp = rampFromAnchors({
  50: { l: 0.9855, c: 0.0057, h: 84.566 }, // cream-50
  100: { l: 0.9653, c: 0.0102, h: 81.7951 }, // cream-100 — default page bg
  200: { l: 0.9417, c: 0.016, h: 82.792 }, // cream-200 — sunken / hover
  300: { l: 0.9037, c: 0.0224, h: 80.6825 }, // cream-300 — hairline border
  400: { l: 0.6976, c: 0.0111, h: 174.115 }, // ink-400 — disabled / faint
  500: { l: 0.553, c: 0.0129, h: 175.9657 }, // ink-500 — placeholder / subtle
  600: { l: 0.442, c: 0.0154, h: 184.5143 }, // ink-600 — tertiary
  700: { l: 0.3399, c: 0.0175, h: 184.9582 }, // ink-700 — secondary text
  800: { l: 0.2805, c: 0.0181, h: 184.5815 }, // ink-800
  900: { l: 0.2335, c: 0.0144, h: 188.618 }, // ink-900 — primary text
  950: { l: 0.1735, c: 0.0144, h: 188.618 }, // interp darkest canvas (< ink-900, hue/chroma held)
});

// ---------------------------------------------------------------------------
// Neutral — white card surface (50 = #FFFFFF) down to warm grey. `bg-elev-*`
// map to neutral-50 so cards read as Lark's --surface white.
// ---------------------------------------------------------------------------

export const neutralRamp: OklchRamp = rampFromAnchors({
  50: { l: 1, c: 0, h: 0 }, // #FFFFFF — elevated card
  100: { l: 0.9855, c: 0.0057, h: 84.566 }, // cream-50
  200: { l: 0.9653, c: 0.0102, h: 81.7951 }, // cream-100
  300: { l: 0.9417, c: 0.016, h: 82.792 }, // cream-200
  400: { l: 0.9037, c: 0.0224, h: 80.6825 }, // cream-300
  500: { l: 0.8524, c: 0.0314, h: 81.7394 }, // cream-400 #D9CDB8
  600: { l: 0.6976, c: 0.0111, h: 174.115 }, // ink-400
  700: { l: 0.553, c: 0.0129, h: 175.9657 }, // ink-500
  800: { l: 0.442, c: 0.0154, h: 184.5143 }, // ink-600
  900: { l: 0.3399, c: 0.0175, h: 184.9582 }, // ink-700
  950: { l: 0.2805, c: 0.0181, h: 184.5815 }, // ink-800
});

// ---------------------------------------------------------------------------
// Accent — teal (Lark default brand). Lark's --accent = teal-600 and
// --accent-hover = teal-700, so ramp-500 MUST be the brand teal-600. Anchors
// from #E6F0EF / #C6DEDB / interp / #6FAEA8 / #2E7A74 / #1F6661 / #16504C /
// #0F3C39 / interp / interp / interp. hex→OKLCH via the project converter.
// ramp-500 = teal-600 = #1F6661 = Lark --accent; ramp-600 = teal-700 = --accent-hover.
// teal-600 is dark, so white-equivalent foreground (neutral-50) passes AA
// (see light.ts / dark.ts).
// ---------------------------------------------------------------------------

export const accentRamp: OklchRamp = rampFromAnchors({
  50: { l: 0.9473, c: 0.0107, h: 189.8183 }, // teal-50  #E6F0EF
  100: { l: 0.882, c: 0.0259, h: 187.6092 }, // teal-100 #C6DEDB
  200: { l: 0.7943, c: 0.0458, h: 188.1613 }, // interp (teal-100 ↔ teal-300, hue held)
  300: { l: 0.7065, c: 0.0656, h: 188.1613 }, // teal-300 #6FAEA8
  400: { l: 0.531, c: 0.0746, h: 187.9484 }, // teal-500 #2E7A74
  500: { l: 0.4657, c: 0.0693, h: 188.3628 }, // teal-600 #1F6661 — BRAND accent (Lark --accent)
  600: { l: 0.3934, c: 0.0588, h: 188.4665 }, // teal-700 #16504C — accent-hover (Lark --accent-hover)
  700: { l: 0.3252, c: 0.0481, h: 188.7408 }, // teal-800 #0F3C39
  800: { l: 0.2652, c: 0.0375, h: 188.7408 }, // interp darker (hue of teal-800 held)
  900: { l: 0.2052, c: 0.0265, h: 188.7408 }, // interp darker
  950: { l: 0.1452, c: 0.0183, h: 188.7408 }, // interp darkest
});

// Primary shares the accent ramp (Lark treats the brand accent as primary).
export const primaryRamp: OklchRamp = accentRamp;

// ---------------------------------------------------------------------------
// Secondary — gold / ochre. Lark gold-100 #F6E9C9 / gold-300 #ECCF82 /
// gold-500 #DDB23F / gold-600 #C99826 at 100/300/500/600; 50/200/400/700/800/
// 900/950 interpolated (lightness moves, hue ~88-92° held near the anchors).
// ---------------------------------------------------------------------------

export const secondaryRamp: OklchRamp = rampFromAnchors({
  50: { l: 0.9681, c: 0.0199, h: 88.5304 }, // interp (lighter than gold-100, hue of gold-100 held)
  100: { l: 0.9361, c: 0.0443, h: 88.5304 }, // gold-100 #F6E9C9
  200: { l: 0.8992, c: 0.073, h: 89.5477 }, // interp (gold-100 ↔ gold-300)
  300: { l: 0.8622, c: 0.1016, h: 89.5477 }, // gold-300 #ECCF82
  400: { l: 0.8222, c: 0.1196, h: 87.721 }, // interp (gold-300 ↔ gold-500)
  500: { l: 0.7822, c: 0.1375, h: 87.721 }, // gold-500 #DDB23F
  600: { l: 0.7079, c: 0.1345, h: 83.2103 }, // gold-600 #C99826
  700: { l: 0.6079, c: 0.1157, h: 83.2103 }, // interp darker (hue of gold-600 held)
  800: { l: 0.4879, c: 0.0888, h: 83.2103 }, // interp darker
  900: { l: 0.3679, c: 0.0619, h: 83.2103 }, // interp darker
  950: { l: 0.2579, c: 0.0404, h: 83.2103 }, // interp darkest
});

// ---------------------------------------------------------------------------
// Status ramps — anchored at 500 on Lark's single semantic shade (#2E8B57
// success, #C99826 warning, #C44536 danger, #3E7CA8 info / sky-500), lightness
// interpolated to bracket the anchor (hue + chroma held near the anchor).
// ---------------------------------------------------------------------------

export const successRamp: OklchRamp = rampFromAnchors({
  50: { l: 0.96, c: 0.03, h: 155 },
  100: { l: 0.92, c: 0.05, h: 155 },
  200: { l: 0.86, c: 0.075, h: 155 },
  300: { l: 0.77, c: 0.1, h: 155 },
  400: { l: 0.66, c: 0.112, h: 155 },
  500: { l: 0.5685, c: 0.1187, h: 154.9491 }, // #2E8B57
  600: { l: 0.49, c: 0.11, h: 155 },
  700: { l: 0.4, c: 0.092, h: 155 },
  800: { l: 0.31, c: 0.072, h: 155 },
  900: { l: 0.23, c: 0.05, h: 155 },
  950: { l: 0.15, c: 0.032, h: 155 },
});

export const warningRamp: OklchRamp = rampFromAnchors({
  50: { l: 0.97, c: 0.035, h: 85.5 },
  100: { l: 0.94, c: 0.06, h: 85.5 },
  200: { l: 0.89, c: 0.09, h: 85.5 },
  300: { l: 0.83, c: 0.11, h: 85.5 },
  400: { l: 0.76, c: 0.122, h: 85.5 },
  500: { l: 0.7079, c: 0.1345, h: 83.2103 }, // #C99826
  600: { l: 0.61, c: 0.118, h: 85.5 },
  700: { l: 0.5, c: 0.1, h: 85.5 },
  800: { l: 0.4, c: 0.08, h: 85.5 },
  900: { l: 0.3, c: 0.058, h: 85.5 },
  950: { l: 0.19, c: 0.038, h: 85.5 },
});

export const dangerRamp: OklchRamp = rampFromAnchors({
  50: { l: 0.96, c: 0.025, h: 31 },
  100: { l: 0.92, c: 0.05, h: 31 },
  200: { l: 0.85, c: 0.09, h: 31 },
  300: { l: 0.76, c: 0.13, h: 31 },
  400: { l: 0.65, c: 0.155, h: 31 },
  500: { l: 0.5649, c: 0.1651, h: 29.8099 }, // #C44536
  600: { l: 0.49, c: 0.152, h: 31 },
  700: { l: 0.4, c: 0.125, h: 31 },
  800: { l: 0.31, c: 0.098, h: 31 },
  900: { l: 0.23, c: 0.07, h: 31 },
  950: { l: 0.15, c: 0.045, h: 31 },
});

export const infoRamp: OklchRamp = rampFromAnchors({
  50: { l: 0.96, c: 0.018, h: 241.91 },
  100: { l: 0.92, c: 0.035, h: 241.91 },
  200: { l: 0.85, c: 0.055, h: 241.91 },
  300: { l: 0.75, c: 0.075, h: 241.91 },
  400: { l: 0.65, c: 0.087, h: 241.91 },
  500: { l: 0.5644, c: 0.0937, h: 241.9104 }, // #3E7CA8 — sky-500
  600: { l: 0.49, c: 0.085, h: 241.91 },
  700: { l: 0.4, c: 0.072, h: 241.91 },
  800: { l: 0.31, c: 0.056, h: 241.91 },
  900: { l: 0.23, c: 0.04, h: 241.91 },
  950: { l: 0.15, c: 0.026, h: 241.91 },
});
