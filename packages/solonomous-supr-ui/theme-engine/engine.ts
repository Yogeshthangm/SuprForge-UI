/**
 * The one import point for the reused engines (spec §9: preserve and adapt the Atlas engine, do not rewrite it).
 * Every input is a copy inside this package (theme-engine/inputs, provenance in inputs/PROVENANCE.md):
 *
 * - aio2 `@solonomous/ui-tokens-core` (inputs/aio2-ui-tokens-core, aio2 chatgpt-audit @ e0de8b3f7):
 *   TokenSchema / validateTokens (Zod, OKLCH-only invariant), OklchSchema, WCAG contrast, text pairs, OKLCH maths.
 * - aio2 `@solonomous/ui-ux-7` (inputs/aio2-ui-ux-7, the Atlas skin): its validated light/dark Tokens and ramps.
 * - `@bench/skins` colour helpers (inputs/bench-skins): exact hex/rgb → OKLCH conversion with round-trip precision,
 *   translucent compositing over an opaque backdrop, and source-anchored ramp layout.
 */
export {
  OklchSchema,
  RAMP_STEPS,
  deltaE_OK,
  TokenSchema,
  WCAGContrastRatio,
  WCAG_AA_LARGE,
  WCAG_AA_NORMAL,
  explainIssues,
  gradeContrast,
  makeOKLCH,
  oklchToLinearSrgb,
  validateTextPair,
  validateTokens,
  defineTextPair,
  type OklchRamp,
  type RampStep,
  type TextPairSize,
  type Tokens,
} from "./inputs/aio2-ui-tokens-core/src/index.ts"
export {
  darkTokens as atlasDarkTokens,
  lightTokens as atlasLightTokens,
} from "./inputs/aio2-ui-ux-7/src/index.ts"
export {
  compositeOver,
  contrast,
  oklchColor,
  parseOklch,
  toOklch,
} from "./inputs/bench-skins/src/color.ts"
export {
  rampFromSource,
  type BuiltRamp,
} from "./inputs/bench-skins/src/ramps.ts"
