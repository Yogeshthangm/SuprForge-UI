/**
 * @solonomous/ui-ux-7 — public API barrel.
 *
 * A token-only Tier-3 skin built from the MailChimp "Lark" design system. The
 * runtime artifact is `./tokens.css` (the scoped `[data-skin="ui-ux-7"]`
 * variable blocks); this barrel exports the validated token objects + selector
 * constants for apps/tests that need them.
 *
 *   import '@solonomous/ui-ux-7/tokens.css';
 *   import { lightTokens, SKIN_SELECTOR } from '@solonomous/ui-ux-7';
 */

export {
  darkTokens,
  lightTokens,
  accentRamp,
  primaryRamp,
  inkRamp,
  neutralRamp,
  secondaryRamp,
  SKIN_SELECTOR,
  SKIN_DARK_SELECTOR,
  tokensCss,
} from './tokens/index.ts';
