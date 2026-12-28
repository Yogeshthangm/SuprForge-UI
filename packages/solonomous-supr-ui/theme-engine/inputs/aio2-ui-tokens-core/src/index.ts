/**
 * @solonomous/ui-tokens-core — public API barrel.
 *
 * Downstream packages should import from `@solonomous/ui-tokens-core`:
 *
 *   import { TokenSchema, validateTokens, compileToCss } from '@solonomous/ui-tokens-core';
 *   import { generateRamp, WCAGContrastRatio } from '@solonomous/ui-tokens-core';
 */
export {
  TokenSchema,
  OklchSchema,
  OklchRampSchema,
  ColorSchema,
  ColorRampsSchema,
  TypographySchema,
  FontFamilySchema,
  MotionSchema,
  DensitySchema,
  DensityEntrySchema,
  MetaSchema,
  ThemeModeSchema,
  SemanticValueSchema,
  RAMP_STEPS,
  OKLCH_REGEX,
  OKLCH_MESSAGE,
  type Tokens,
  type OklchRamp,
  type RampStep,
  type ThemeMode,
} from './schema.ts';

export {
  validateTokens,
  explainIssues,
  type Result,
  type Ok,
  type Err,
  type ValidationError,
} from './validate.ts';

export { compileToCss, type CompileCssOptions } from './compile-css.ts';
export { compileToTailwind, type TailwindTheme } from './compile-tailwind.ts';
export { compileToRN, type RNStyles } from './compile-rn.ts';

// Phase 4A completeness — generator, contrast helper, scale banks.
export {
  clampToSrgbGamut,
  formatOklchCss,
  isSrgbGamut,
  linearSrgbToWcagLuminance,
  makeOKLCH,
  maxSrgbChroma,
  oklchToLinearSrgb,
  type OKLCHColor,
} from './oklch.ts';

export { deltaE_OK, generateRamp, type GenerateRampOptions, type RampBase } from './ramp.ts';

export {
  WCAGContrastRatio,
  WCAG_AA_LARGE,
  WCAG_AA_NORMAL,
  WCAG_AAA_LARGE,
  WCAG_AAA_NORMAL,
  gradeContrast,
  type WCAGGrade,
} from './contrast.ts';

// D9.5 — WCAG strict/soft enforcement split via `textPair`.
export {
  defineTextPair,
  validateTextPair,
  validateTextPairs,
  type TextPair,
  type TextPairLevel,
  type TextPairSize,
  type TextPairViolation,
} from './text-pair.ts';

export {
  DENSITY_MODES,
  DENSITY_MODE_SPECS,
  MOTION_DURATIONS,
  MOTION_DURATIONS_REDUCED,
  MOTION_EASINGS,
  MOTION_EASINGS_REDUCED,
  Z_INDEX_SCALE,
  assertMotionShapeValid,
  assertZIndexBandsValid,
  type DensityModeKey,
  type DensityModeSpec,
  type MotionDurationKey,
  type MotionEasingKey,
  type ZIndexBandKey,
} from './scales.ts';
