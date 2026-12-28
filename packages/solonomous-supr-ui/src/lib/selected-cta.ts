/*
 * SEL-CTA: the shared "selected" fragment of the call-to-action look (the CTA fill, its shadow, its text colour and the
 * control backdrop), emitted once per selection variant. Every class is a literal so Tailwind sees it at build time;
 * each constant is the fragment with one variant prefix on every class. Components join the one they need into their
 * own class list (no tailwind-merge), so an option replaces the default selected classes instead of competing with them.
 */

/** Selected through `data-[active=true]`. */
export const SEL_CTA_ACTIVE =
  "data-[active=true]:[background:var(--sf-cta-bg-hover)] data-[active=true]:shadow-(--sf-cta-shadow-hover) data-[active=true]:text-(color:--sf-cta-fg) data-[active=true]:[-webkit-backdrop-filter:var(--sf-mat-backdrop-control,none)] data-[active=true]:[backdrop-filter:var(--sf-mat-backdrop-control,none)]"

/** Selected through `aria-[current=page]`. */
export const SEL_CTA_CURRENT =
  "aria-[current=page]:[background:var(--sf-cta-bg-hover)] aria-[current=page]:shadow-(--sf-cta-shadow-hover) aria-[current=page]:text-(color:--sf-cta-fg) aria-[current=page]:[-webkit-backdrop-filter:var(--sf-mat-backdrop-control,none)] aria-[current=page]:[backdrop-filter:var(--sf-mat-backdrop-control,none)]"

/** Selected through `aria-pressed`. */
export const SEL_CTA_PRESSED =
  "aria-pressed:[background:var(--sf-cta-bg-hover)] aria-pressed:shadow-(--sf-cta-shadow-hover) aria-pressed:text-(color:--sf-cta-fg) aria-pressed:[-webkit-backdrop-filter:var(--sf-mat-backdrop-control,none)] aria-pressed:[backdrop-filter:var(--sf-mat-backdrop-control,none)]"

/** Selected through `data-[highlighted]` (a highlighted list row). */
export const SEL_CTA_HIGHLIGHTED =
  "data-[highlighted]:[background:var(--sf-cta-bg-hover)] data-[highlighted]:shadow-(--sf-cta-shadow-hover) data-[highlighted]:text-(color:--sf-cta-fg) data-[highlighted]:[-webkit-backdrop-filter:var(--sf-mat-backdrop-control,none)] data-[highlighted]:[backdrop-filter:var(--sf-mat-backdrop-control,none)]"

/** Selected through `data-[checked]` (a checked radio). */
export const SEL_CTA_CHECKED =
  "data-[checked]:[background:var(--sf-cta-bg-hover)] data-[checked]:shadow-(--sf-cta-shadow-hover) data-[checked]:text-(color:--sf-cta-fg) data-[checked]:[-webkit-backdrop-filter:var(--sf-mat-backdrop-control,none)] data-[checked]:[backdrop-filter:var(--sf-mat-backdrop-control,none)]"

/** Selected through a bare `data-[active]` (Base UI sets `data-active` with no value on the active tab). */
export const SEL_CTA_DATA_ACTIVE =
  "data-[active]:[background:var(--sf-cta-bg-hover)] data-[active]:shadow-(--sf-cta-shadow-hover) data-[active]:text-(color:--sf-cta-fg) data-[active]:[-webkit-backdrop-filter:var(--sf-mat-backdrop-control,none)] data-[active]:[backdrop-filter:var(--sf-mat-backdrop-control,none)]"
