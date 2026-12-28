/**
 * Token schema for Solonomous themes.
 *
 * Mirrors `SOLONOMOUS_TURBOREPO_DASHBOARD_AND_FRONTEND_UI_IMPLEMENTATION.md`
 * Part 9 (Token Architecture). Every sub-object is `.strict()` so extra keys
 * are rejected. All color values must be OKLCH strings — no hex, no rgb(),
 * no hsl().
 */
import { z } from 'zod';

// ---------------------------------------------------------------------------
// OKLCH value
// ---------------------------------------------------------------------------

/**
 * OKLCH triplet regex.
 *
 * Accepts:
 *   - `oklch(L C H)`                    — e.g. `oklch(0.98 0.02 120)`
 *   - `oklch(L C H / A)`                — e.g. `oklch(0.98 0.02 120 / 0.5)`
 *
 * Rejects `#...`, `rgb(...)`, `hsl(...)`, and malformed oklch strings.
 */
export const OKLCH_REGEX = /^oklch\(\s*[\d.]+\s+[\d.]+\s+[\d.]+(\s*\/\s*[\d.]+)?\s*\)$/;

export const OKLCH_MESSAGE = 'Only OKLCH colors allowed; no hex, rgb, hsl.';

export const OklchSchema = z.string().regex(OKLCH_REGEX, { message: OKLCH_MESSAGE });

// ---------------------------------------------------------------------------
// Color ramp — exactly 11 OKLCH steps: 50, 100, 200, 300, 400, 500, 600, 700,
// 800, 900, 950.
// ---------------------------------------------------------------------------

export const RAMP_STEPS = [
  '50',
  '100',
  '200',
  '300',
  '400',
  '500',
  '600',
  '700',
  '800',
  '900',
  '950',
] as const;

export type RampStep = (typeof RAMP_STEPS)[number];

export const OklchRampSchema = z
  .object({
    50: OklchSchema,
    100: OklchSchema,
    200: OklchSchema,
    300: OklchSchema,
    400: OklchSchema,
    500: OklchSchema,
    600: OklchSchema,
    700: OklchSchema,
    800: OklchSchema,
    900: OklchSchema,
    950: OklchSchema,
  })
  .strict();

export type OklchRamp = z.infer<typeof OklchRampSchema>;

// ---------------------------------------------------------------------------
// Meta
// ---------------------------------------------------------------------------

export const ThemeModeSchema = z.enum(['light', 'dark']);
export type ThemeMode = z.infer<typeof ThemeModeSchema>;

export const MetaSchema = z
  .object({
    name: z.string().min(1),
    version: z.string().min(1),
    supportedModes: z.array(ThemeModeSchema).min(1).readonly(),
    description: z.string().optional(),
  })
  .strict();

// ---------------------------------------------------------------------------
// Color
// ---------------------------------------------------------------------------

export const ColorRampsSchema = z
  .object({
    primary: OklchRampSchema,
    secondary: OklchRampSchema,
    accent: OklchRampSchema,
    neutral: OklchRampSchema,
    ink: OklchRampSchema,
    success: OklchRampSchema,
    warning: OklchRampSchema,
    danger: OklchRampSchema,
    info: OklchRampSchema.optional(),
  })
  .strict();

/**
 * Semantic aliases are CSS-variable references like `var(--color-primary-500)`
 * — we enforce that they are `var(...)` references rather than raw colors so
 * no hex/rgb/hsl can sneak in through the semantic layer.
 */
export const SemanticValueSchema = z.string().regex(/^var\(--[a-z0-9-]+\)$/i, {
  message: 'Semantic colors must reference a CSS variable, e.g. var(--color-primary-500).',
});

export const ColorSchema = z
  .object({
    ramps: ColorRampsSchema,
    semantic: z.record(z.string(), SemanticValueSchema).optional(),
  })
  .strict();

// ---------------------------------------------------------------------------
// Typography
// ---------------------------------------------------------------------------

export const FontFamilySchema = z
  .object({
    sans: z.string().min(1),
    serif: z.string().min(1).optional(),
    mono: z.string().min(1),
    display: z.string().min(1).optional(),
    body: z.string().min(1).optional(),
  })
  .strict();

export const TypographySchema = z
  .object({
    fontFamily: FontFamilySchema,
    fontSize: z.record(z.string(), z.string()),
    fontWeight: z.record(z.string(), z.number()),
    lineHeight: z.record(z.string(), z.number()),
    letterSpacing: z.record(z.string(), z.string()).optional(),
  })
  .strict();

// ---------------------------------------------------------------------------
// Motion
// ---------------------------------------------------------------------------

export const MotionSchema = z
  .object({
    duration: z.record(z.string(), z.string()),
    easing: z.record(z.string(), z.string()),
  })
  .strict();

// ---------------------------------------------------------------------------
// Density
// ---------------------------------------------------------------------------

export const DensityEntrySchema = z
  .object({
    spacingScale: z.number(),
    fontSizeScale: z.number(),
    /**
     * Extended Phase-4A fields — optional to stay backward-compatible with
     * ui-v4's existing 2-field density block. Themes that want to expose
     * row-height + line-height controls populate these.
     */
    lineHeightScale: z.number().optional(),
    rowHeightScale: z.number().optional(),
  })
  .strict();

export const DensitySchema = z
  .object({
    compact: DensityEntrySchema,
    comfortable: DensityEntrySchema,
    spacious: DensityEntrySchema,
  })
  .strict();

// ---------------------------------------------------------------------------
// Root TokenSchema
// ---------------------------------------------------------------------------

/**
 * Recursively walks a value looking for forbidden color syntaxes. Returns the
 * dotted-path of the first offending field, or `null` if clean.
 *
 * This guards against hex/rgb/hsl slipping in through `record(...)` fields
 * (typography, spacing, shadow, etc.) which a naive refine would otherwise
 * let through.
 */
const FORBIDDEN_COLOR = /#[0-9a-f]{3,8}\b|\brgba?\(|\bhsla?\(/i;

const findForbiddenColor = (input: unknown, path: (string | number)[] = []): string | null => {
  if (typeof input === 'string') {
    return FORBIDDEN_COLOR.test(input) ? path.join('.') : null;
  }
  if (Array.isArray(input)) {
    for (let i = 0; i < input.length; i += 1) {
      const hit = findForbiddenColor(input[i], [...path, i]);
      if (hit !== null) return hit;
    }
    return null;
  }
  if (input !== null && typeof input === 'object') {
    for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
      const hit = findForbiddenColor(v, [...path, k]);
      if (hit !== null) return hit;
    }
  }
  return null;
};

export const TokenSchema = z
  .object({
    meta: MetaSchema,
    color: ColorSchema,
    typography: TypographySchema,
    spacing: z.record(z.string(), z.string()),
    radius: z.record(z.string(), z.string()),
    shadow: z.record(z.string(), z.string()),
    motion: MotionSchema,
    zIndex: z.record(z.string(), z.number()),
    density: DensitySchema.optional(),
  })
  .strict()
  .superRefine((value, ctx) => {
    const hit = findForbiddenColor(value);
    if (hit !== null) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: OKLCH_MESSAGE,
        path: hit.length > 0 ? hit.split('.') : [],
      });
    }
  });

export type Tokens = z.infer<typeof TokenSchema>;
