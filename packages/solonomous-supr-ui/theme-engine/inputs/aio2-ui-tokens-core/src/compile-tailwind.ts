/**
 * Compile a `Tokens` object to a Tailwind theme fragment suitable for use
 * under `theme: { extend: ... }` in a Tailwind config.
 *
 * All color values remain OKLCH strings (Tailwind supports arbitrary color
 * strings verbatim). Shape follows Tailwind's nested-record convention:
 *
 *   colors: { primary: { 50: 'oklch(...)', ..., 950: 'oklch(...)' }, ... }
 */
import { RAMP_STEPS } from './schema.ts';

import type { Tokens } from './schema.ts';

export interface TailwindTheme {
  readonly colors: Record<string, Record<string, string>>;
  readonly fontFamily: Record<string, string>;
  readonly fontSize: Record<string, string>;
  readonly fontWeight: Record<string, number>;
  readonly lineHeight: Record<string, number>;
  readonly letterSpacing: Record<string, string>;
  readonly spacing: Record<string, string>;
  readonly borderRadius: Record<string, string>;
  readonly boxShadow: Record<string, string>;
  readonly transitionDuration: Record<string, string>;
  readonly transitionTimingFunction: Record<string, string>;
  readonly zIndex: Record<string, number>;
}

const flattenRamp = (ramp: Record<string, string>): Record<string, string> => {
  const out: Record<string, string> = {};
  for (const step of RAMP_STEPS) {
    const value = ramp[step];
    if (value !== undefined) out[step] = value;
  }
  return out;
};

export const compileToTailwind = (tokens: Tokens): TailwindTheme => {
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

  const ff = tokens.typography.fontFamily;
  const fontFamily: Record<string, string> = {
    sans: ff.sans,
    mono: ff.mono,
  };
  if (ff.serif !== undefined) fontFamily['serif'] = ff.serif;
  if (ff.display !== undefined) fontFamily['display'] = ff.display;
  if (ff.body !== undefined) fontFamily['body'] = ff.body;

  return {
    colors,
    fontFamily,
    fontSize: { ...tokens.typography.fontSize },
    fontWeight: { ...tokens.typography.fontWeight },
    lineHeight: { ...tokens.typography.lineHeight },
    letterSpacing: { ...(tokens.typography.letterSpacing ?? {}) },
    spacing: { ...tokens.spacing },
    borderRadius: { ...tokens.radius },
    boxShadow: { ...tokens.shadow },
    transitionDuration: { ...tokens.motion.duration },
    transitionTimingFunction: { ...tokens.motion.easing },
    zIndex: { ...tokens.zIndex },
  };
};
