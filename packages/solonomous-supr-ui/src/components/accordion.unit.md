## What

Accordion on direct Base UI Accordion: a bordered list of titled items whose panels open and close, one at a time or several at once.

## Capabilities

- Single or multiple open panels.
- Items open at first through `defaultValue`.
- Titles and contents are React nodes.
- An unstyled variant whose parts take the caller's Tailwind classes through `classNames` (from 1.1.0)
- A card variant: each item on its own surface card with an accent chevron chip, for page-level sections such as a syllabus (from 1.2.0)
- An inset variant: surface-2 tiles for an accordion nested inside a card, the open one raised to the surface (from 1.2.0)

## Use it when / do not use it when

- Use it for sections of a page that the reader opens on demand, such as a list of questions and answers.
- Use `ui-component:tabs` when one of several views is shown at a time in the same place.

## Limitations

- `suprworks`, `webally` and `aio2` in the source are SuprForge theme and design-source names, not client names (CR-11).
- Uncontrolled only: there is no `value`, no change callback and no disabled item.
- The heading level is not a prop. Base UI renders each header as an `h3`.
- `accordion.test.tsx` covers expand and collapse, single and `multiple`, `defaultValue`, Enter, Space, Tab and axe, the unstyled variant (no kit class, toggling, all open, axe), and the card and inset variants (each part's kit classes, the title area, the `aria-hidden` chevron chip, toggling, single and `multiple` with `defaultValue`, Enter and Space, `classNames` ignored, axe). `accordion-class-strings.test.tsx` pins the bordered output. Arrow-key movement between triggers is Base UI behaviour that needs real layout, so it is not tested in jsdom.
- `variant="unstyled"` draws no keyboard focus indicator, no open-state chevron rotation and no height animation of its own. The caller supplies them through `classNames` (WCAG 2.4.7 for the focus indicator), for example with `focus-visible:` classes and Base UI's `data-[panel-open]` attribute on the trigger.
- lucide-react puts its own marker classes (`lucide lucide-chevron-down`) on the chevron in both variants. They carry no style from this package.

## Changelog

- 1.2.0 (2026-12-14)
