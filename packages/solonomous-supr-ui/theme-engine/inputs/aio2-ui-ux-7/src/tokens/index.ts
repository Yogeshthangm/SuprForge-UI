/**
 * Skin token entry point.
 *
 * Re-exports the light + dark token sets AND validates each through
 * `validateTokens()` at module-init — any invariant violation (a stray hex
 * color, a missing ramp step, an unknown top-level key, …) throws at import so
 * the build cannot ship an invalid skin bundle. Mirrors ui-v4's tokens/index.ts.
 */

import { validateTokens, explainIssues } from '../../../aio2-ui-tokens-core/src/index.ts';

import { darkTokens } from './dark.ts';
import { lightTokens } from './light.ts';

const assertValid = (name: string, input: unknown): void => {
  const result = validateTokens(input);
  if (!result.ok) {
    throw new Error(`ui-ux-7 ${name} tokens are invalid:\n${explainIssues(result.error.issues)}`);
  }
};

assertValid('light', lightTokens);
assertValid('dark', darkTokens);

export { darkTokens, lightTokens };
export { accentRamp, primaryRamp, inkRamp, neutralRamp, secondaryRamp } from './ramps.ts';
export { SKIN_SELECTOR, SKIN_DARK_SELECTOR, tokensCss } from './css.ts';
