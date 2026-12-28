/**
 * Scoped CSS variable bundle for the MailChimp "Lark" skin (ui-ux-7).
 *
 * Both blocks are emitted under a `[data-skin="ui-ux-7"]` selector (NOT
 * `:root`) so the skin is additive + reversible: imported AFTER
 * `@solonomous/ui-v4/tokens.css`, it overrides ui-v4's token surface only when
 * `<html data-skin="ui-ux-7">` is present; drop the attribute and the UI falls
 * back to ui-v4.
 *
 * Cascade + specificity contract (audited — the skin would silently no-op if
 * this were wrong):
 *
 *   light/base → `[data-skin="ui-ux-7"]`                    (specificity 0,1,0)
 *   dark       → `[data-skin="ui-ux-7"][data-theme="dark"]` (specificity 0,2,0)
 *
 * - ui-v4 emits its light/base tokens under `:root` (specificity 0,0,0) and its
 *   dark tokens under `[data-theme="dark"]` (specificity 0,1,0).
 * - This skin's light block (0,1,0) beats ui-v4's `:root` (0,0,0). ✅
 * - This skin's dark block (0,2,0 — two attribute selectors) beats ui-v4's
 *   `[data-theme="dark"]` (0,1,0), so the warm-ink dark variant wins when both
 *   `data-skin` + `data-theme=dark` are set. ✅
 * - Import order is the tiebreaker only when specificity ties; here the skin's
 *   specificity is strictly higher in BOTH modes, so it overrides regardless of
 *   order. The README still documents "import AFTER ui-v4" as defence-in-depth.
 *
 * `compileToCss`'s `mode` only switches the DEFAULT selector — passing an
 * explicit `selector` with the default (light) call emits any token object
 * under any selector, which is exactly what the combined dark selector needs.
 *
 * Pure — no filesystem side effects. `scripts/emit-tokens-css.mjs` writes the
 * result to dist/tokens.css post-build.
 */

import { compileToCss } from '../../../aio2-ui-tokens-core/src/index.ts';

import { darkTokens } from './dark.ts';
import { lightTokens } from './light.ts';

export const SKIN_SELECTOR = '[data-skin="ui-ux-7"]';
export const SKIN_DARK_SELECTOR = '[data-skin="ui-ux-7"][data-theme="dark"]';

const HEADER = `/*
 * @solonomous/ui-ux-7 — token bundle
 * MailChimp "Lark" warm-editorial skin (cream + teal + serif display). Light/base
 * applies under [data-skin="ui-ux-7"]; dark applies under
 * [data-skin="ui-ux-7"][data-theme="dark"]. Import AFTER @solonomous/ui-v4/tokens.css.
 * Generated from src/tokens — DO NOT edit dist/tokens.css by hand.
 */
`;

const lightBlock = compileToCss(lightTokens, { selector: SKIN_SELECTOR });
const darkBlock = compileToCss(darkTokens, { selector: SKIN_DARK_SELECTOR });

export const tokensCss: string = `${HEADER}\n${lightBlock}\n\n${darkBlock}\n`;
