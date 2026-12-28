/**
 * Compile a `Tokens` object to a React Native–friendly style dictionary.
 *
 * Shape mirrors what a RN StyleSheet typically consumes:
 *   { colors: { primary: { 50: '...', ... }, ... },
 *     spacing: { ... },
 *     radius: { ... },
 *     fontSizes: { ... },
 *     fontWeights: { ... } }
 *
 * Limitations:
 *   - React Native's `View` / `Text` style props do NOT universally accept
 *     `oklch(...)` strings. Older Fabric versions and Hermes/JSC environments
 *     reject them, falling back to black. Consumers are expected to convert
 *     OKLCH → hex/rgb at build time using a separate color pipeline before
 *     feeding values to RN StyleSheet, or to target a RN version that
 *     supports CSS Color 4.
 *   - `fontSize` values are emitted as strings (e.g. `'16px'`); RN expects
 *     numbers. Consumers must strip the unit / convert px → dp as appropriate.
 *   - Shadow/motion/z-index are omitted; RN has its own shadow model and no
 *     CSS transition concept.
 *
 * The compiler is intentionally a thin, lossless reshape — it does not do
 * color conversion or unit stripping.
 */
import { RAMP_STEPS } from './schema.ts';

import type { Tokens } from './schema.ts';

export interface RNStyles {
  readonly colors: Record<string, Record<string, string>>;
  readonly spacing: Record<string, string>;
  readonly radius: Record<string, string>;
  readonly fontSizes: Record<string, string>;
  readonly fontWeights: Record<string, number>;
}

const flattenRamp = (ramp: Record<string, string>): Record<string, string> => {
  const out: Record<string, string> = {};
  for (const step of RAMP_STEPS) {
    const value = ramp[step];
    if (value !== undefined) out[step] = value;
  }
  return out;
};

export const compileToRN = (tokens: Tokens): RNStyles => {
  const colors: Record<string, Record<string, string>> = {
    primary: flattenRamp(tokens.color.ramps.primary),
    secondary: flattenRamp(tokens.color.ramps.secondary),
    accent: flattenRamp(tokens.color.ramps.accent),
    neutral: flattenRamp(tokens.color.ramps.neutral),
    ink: flattenRamp(tokens.color.ramps.ink),
    success: flattenRamp(tokens.color.ramps.success),
    warning: flattenRamp(tokens.color.ramps.warning),
    danger: flattenRamp(tokens.color.ramps.danger),
  };
  if (tokens.color.ramps.info !== undefined) {
    colors['info'] = flattenRamp(tokens.color.ramps.info);
  }

  return {
    colors,
    spacing: { ...tokens.spacing },
    radius: { ...tokens.radius },
    fontSizes: { ...tokens.typography.fontSize },
    fontWeights: { ...tokens.typography.fontWeight },
  };
};
