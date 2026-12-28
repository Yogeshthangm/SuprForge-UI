/**
 * Compile a `Tokens` object to a CSS custom-property bundle.
 *
 * Output invariants:
 *   - Every ramp step becomes `--color-<ramp>-<step>: oklch(...);`.
 *   - Typography, spacing, radius, shadow, motion, z-index all emit as CSS
 *     variables under `--<category>-<key>`.
 *   - No physical CSS properties (`margin-left`, `padding-left`, etc.) — this
 *     bundle is a variable declaration block, not layout rules.
 *   - No hex / rgb() / hsl() leaks: the schema rejects those upstream, and we
 *     only interpolate pre-validated strings here.
 *   - Light mode writes under the given `selector` (default `:root`); dark
 *     mode writes under `[data-theme="dark"]`.
 */
import { RAMP_STEPS } from './schema.ts';

import type { Tokens } from './schema.ts';

export interface CompileCssOptions {
  /** Selector to scope variables under. Defaults to `:root`. */
  readonly selector?: string;
  /**
   * Mode to emit. `'dark'` switches the selector to `[data-theme="dark"]`
   * regardless of `selector`. Defaults to `'light'`.
   */
  readonly mode?: 'light' | 'dark';
}

const INDENT = '  ';

const pushRampVars = (lines: string[], name: string, ramp: Record<string, string>): void => {
  for (const step of RAMP_STEPS) {
    const value = ramp[step];
    if (value === undefined) continue;
    lines.push(`${INDENT}--color-${name}-${step}: ${value};`);
  }
};

/**
 * Build a block of CSS custom-property declarations from a token object. The
 * result is a single `<selector> { ... }` block.
 */
export const compileToCss = (tokens: Tokens, opts: CompileCssOptions = {}): string => {
  const mode = opts.mode ?? 'light';
  const selector = mode === 'dark' ? '[data-theme="dark"]' : (opts.selector ?? ':root');

  const lines: string[] = [];
  lines.push(`${selector} {`);

  // --- color ramps ----------------------------------------------------------
  const ramps = tokens.color.ramps;
  pushRampVars(lines, 'primary', ramps.primary);
  pushRampVars(lines, 'secondary', ramps.secondary);
  pushRampVars(lines, 'accent', ramps.accent);
  pushRampVars(lines, 'neutral', ramps.neutral);
  pushRampVars(lines, 'ink', ramps.ink);
  pushRampVars(lines, 'success', ramps.success);
  pushRampVars(lines, 'warning', ramps.warning);
  pushRampVars(lines, 'danger', ramps.danger);
  if (ramps.info !== undefined) {
    pushRampVars(lines, 'info', ramps.info);
  }

  // --- semantic aliases -----------------------------------------------------
  if (tokens.color.semantic !== undefined) {
    for (const [key, value] of Object.entries(tokens.color.semantic)) {
      lines.push(`${INDENT}--color-${key}: ${value};`);
    }
  }

  // --- typography -----------------------------------------------------------
  const ff = tokens.typography.fontFamily;
  lines.push(`${INDENT}--font-family-sans: ${ff.sans};`);
  lines.push(`${INDENT}--font-family-mono: ${ff.mono};`);
  if (ff.serif !== undefined) lines.push(`${INDENT}--font-family-serif: ${ff.serif};`);
  if (ff.display !== undefined) lines.push(`${INDENT}--font-family-display: ${ff.display};`);
  if (ff.body !== undefined) lines.push(`${INDENT}--font-family-body: ${ff.body};`);

  for (const [k, v] of Object.entries(tokens.typography.fontSize)) {
    lines.push(`${INDENT}--font-size-${k}: ${v};`);
  }
  for (const [k, v] of Object.entries(tokens.typography.fontWeight)) {
    lines.push(`${INDENT}--font-weight-${k}: ${v};`);
  }
  for (const [k, v] of Object.entries(tokens.typography.lineHeight)) {
    lines.push(`${INDENT}--line-height-${k}: ${v};`);
  }
  if (tokens.typography.letterSpacing !== undefined) {
    for (const [k, v] of Object.entries(tokens.typography.letterSpacing)) {
      lines.push(`${INDENT}--letter-spacing-${k}: ${v};`);
    }
  }

  // --- spacing / radius / shadow -------------------------------------------
  for (const [k, v] of Object.entries(tokens.spacing)) {
    lines.push(`${INDENT}--spacing-${k}: ${v};`);
  }
  for (const [k, v] of Object.entries(tokens.radius)) {
    lines.push(`${INDENT}--radius-${k}: ${v};`);
  }
  for (const [k, v] of Object.entries(tokens.shadow)) {
    lines.push(`${INDENT}--shadow-${k}: ${v};`);
  }

  // --- motion ---------------------------------------------------------------
  for (const [k, v] of Object.entries(tokens.motion.duration)) {
    lines.push(`${INDENT}--duration-${k}: ${v};`);
  }
  for (const [k, v] of Object.entries(tokens.motion.easing)) {
    lines.push(`${INDENT}--easing-${k}: ${v};`);
  }

  // --- z-index --------------------------------------------------------------
  for (const [k, v] of Object.entries(tokens.zIndex)) {
    lines.push(`${INDENT}--z-${k}: ${v};`);
  }

  // --- density (optional) ---------------------------------------------------
  if (tokens.density !== undefined) {
    for (const densityMode of ['compact', 'comfortable', 'spacious'] as const) {
      const entry = tokens.density[densityMode];
      lines.push(`${INDENT}--density-${densityMode}-spacing-scale: ${entry.spacingScale};`);
      lines.push(`${INDENT}--density-${densityMode}-font-size-scale: ${entry.fontSizeScale};`);
    }
  }

  lines.push('}');
  return lines.join('\n');
};
