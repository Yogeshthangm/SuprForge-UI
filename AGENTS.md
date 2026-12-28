# SuprForge-UI: how to work here

Written 28 Dec 2026, 2:30 PM IST. These rules hold for every person and every AI agent that works in this repository.

## The one principle

**Whatever is made here goes into SuprForge as it is. Nobody writes it again there.** SuprForge has the same components, with
the same names, the same props and the same tokens. So use those names, and nothing beside them:

- a new look is a **skin** (one file of values),
- a new screen is a **page** made of kit parts,
- a part the kit does not have is a **new part**, written the way the kit writes its own ("Make a new part", below).

If a change would work only in this repository, it is the wrong change.

## The job

SuprForge-UI is the SuprForge dashboard with every shared component and example data. There is no server and no real data.
**The job is to make a new skin.** The skin then goes back into SuprForge, alone, and must work there without a change.

Nearly all work happens in **one file**:

    packages/solonomous-supr-ui/theme-engine/definitions/my-skin.ts

## How it fits together

    Base UI            behaviour: focus, keyboard, pop-ups, screen readers. It has no look at all.
      ↓
    Shared kit         packages/solonomous-supr-ui/src: Button, Card, Table, Dialog and so on. Plain parts: shape,
                       variants, sizes, states. Every colour, corner, shadow and font is a token, never a value.
      ↓
    Skin               one file of values for those tokens, light and dark. This is what you make.
      ↓
    Pages              src/: put kit parts together. A page has no look of its own.

1. A component says `bg-fill text-on-fill`. It never says which colour that is.
2. Tailwind turns the class into a token: `bg-fill` reads `--sf-fill`.
3. The skin says what the token is: `"sf-fill": "linear-gradient(...)"`.
4. `pnpm dev` or `pnpm build:themes` turns the skin file into CSS:
   `packages/solonomous-supr-ui/src/styles/themes/compiled/my-skin.css`, all under `html[data-brand="my-skin"]`.
5. The skin switch in the top bar sets `data-brand` on `<html>`. The moon or sun sets `data-theme` to light or dark.

One value changed in the skin therefore shows in every part, on every page. That is the whole idea; keep it that way.

## Rules

**Do**

- Set the look in the skin file only.
- Give every colour for light **and** dark.
- Build pages only from kit parts, by package name: `@solonomous/solonomous-supr-ui/components/button`.
- Use a part's own `variant`, `tone` and `size` when you want it different on a page.
- Use Tailwind for layout only on a page: `flex`, `grid`, `gap-4`, `p-6`, `w-full`, `md:grid-cols-2`.
- Need a coloured area of your own on a page? Token classes only: `bg-surface`, `text-fg-muted`, `border-border`,
  `bg-fill text-on-fill`.
- Run `pnpm check` before every hand-over.

**Do not**

- Do not change anything in `packages/solonomous-supr-ui` except files in `theme-engine/definitions/`, and there not
  `webally-glass.ts`. `pnpm check:kit` finds it, and the change would be lost when the skin goes back.
- Do not edit `styles/themes/compiled/*.css`. The build writes them.
- Do not write a colour in a page or component: no `#ff5500`, no `rgb()`, no `bg-blue-500`, no `style={{ color }}`.
- Do not restyle a kit part from outside: no colour, border, shadow, corner or font class on `<Button>`, `<Card>` and so on.
- Do not write raw controls: no `<button>`, `<input>`, `<select>`, `<textarea>`, `<table>`, `<dialog>`. The kit has them.
- Do not write CSS that reaches into a component (`.my-skin button { … }`). If a token is missing, see "When a token is missing".
- Do not add another component library, CSS-in-JS or icon set. Icons are `lucide-react`.
- Do not switch a check off (`eslint-disable`, editing `kit.lock.json`, editing the check scripts).
- Do not put real names, customer data, passwords or keys in here.

**Reuse first.** Before you write any part: look in the kit (the Components page shows all of it), then for a popular open
source tool with an MIT, Apache, BSD or ISC licence that is not a second component library, and write your own only when
neither has it. Say in HANDBACK.md what you looked for.

## Use the kit's names

The names below are the real ones. The types in `packages/solonomous-supr-ui/src` are the truth for every other part, and the
Components page shows each one. Never guess a prop: open the file, or its `.unit.md`.

| You need | Use | Its options |
| --- | --- | --- |
| A button | `Button`, `IconButton` | `variant`, `size`, `tone` |
| A status or count | `Badge` | `tone`, `variant`: soft, solid, outline, cta, dashed |
| A notice | `Alert` | `tone`: neutral, info, success, warning, danger |
| A box | `Card` with `CardHeader`, `CardTitle`, `CardContent` | `variant`: surface, row, dashed, inset, outlined; `padding`: none, sm, md, lg |
| Tabs or a choice | `Tabs`, `ToggleGroup` | `variant`: line, pill, chip |
| A field | `Input`, `Textarea`, `Select`, `Checkbox`, `Switch`, `RadioGroup`, `DatePicker` | `size`, `variant` |
| A whole form | `useSuprForm` (`compositions/form`), with a Zod schema | TanStack Form is inside |
| A table | `Table` for a simple one, `DataTable` for sorting, filters and pages | TanStack Table is inside |
| A pop-up | `Dialog`, `Sheet`, `Popover`, `DropdownMenu` | |
| A page's head | `PageHeader` | title, description, actions |

| You draw something yourself | Classes |
| --- | --- |
| Page, card, quiet tile, pop-up | `bg-bg`, `bg-surface`, `bg-surface-2`, `bg-overlay` |
| Text, quiet text | `text-fg`, `text-fg-muted` |
| Lines | `border-border`, `border-border-subtle`, `border-border-strong` |
| A filled area | `bg-fill text-on-fill` |
| A meaning | `bg-success-soft text-success-text`, and the same for `warning`, `danger`, `info` |
| Corners, shadows | `rounded-control`, `rounded-surface`, `rounded-card`, `shadow-1` to `shadow-3` |
| Keyboard focus | `focus-visible:ring-2 focus-visible:ring-ring` |
| Glass | nothing: the skin decides |

Right:

```tsx
<Card padding="md">
  <p className="text-fg-muted text-sm">Waiting for review</p>
  <Button onClick={approve}>Approve</Button>
</Card>
```

Wrong, and refused by `pnpm check`:

```tsx
<div className="rounded-xl bg-[#0f766e]/20 p-4 backdrop-blur-xl">
  <p className="text-gray-400 dark:text-gray-200">Waiting for review</p>
  <button style={{ background: "teal" }}>Approve</button>
</div>
```

## Make a new part

Only when the kit has nothing for it. A small difference to a kit part is an option on that part: ask for it in HANDBACK.md.

1. **Look first:** the Components and Compositions pages, then open source ("Reuse first"). Write down what you looked for.
2. **One file:** `src/components/<name>.tsx`, lower case with dashes. A named export, `ProgressRing` in `progress-ring.tsx`.
3. **Built from kit parts,** imported by package name. What you draw yourself uses only the classes above.
4. **It knows nothing about this app:** no import from `@/…` or `next/…`, no data loading. Texts, links and data are props.
5. **Props as the kit names them:** `variant`, `tone`, `size`, `className` (for layout only), `label` for the name a screen
   reader says, `onClick` and `onValueChange` for events. Export the props type: `ProgressRingProps`.
6. **No value of its own.** If no class fits, name an optional token with a fallback, `bg-[var(--sf-ring-bg,var(--sf-surface-2))]`,
   and list the token in HANDBACK.md.
7. **Works for everybody:** by keyboard, with a visible focus, in light and dark, at phone width, in every skin of the switch.
8. **A record beside it,** `<name>.unit.md`, with `## What`, `## Capabilities`, `## Use it when / do not use it when` and
   `## Limitations`. Any `.unit.md` in the kit is an example.

`packages/solonomous-supr-ui/src/components/progress-ring.tsx` is a good short example. In SuprForge the file moves into the
kit as it is; the tests are added there.

## Make a new page

`src/app/(dashboard)/<name>/page.tsx` holds only the route and returns a module from `src/modules/<name>-page.tsx`. The module puts
kit parts together. Example data goes in `src/data`, the menu entry in `src/shell/nav.ts`.

## Make the skin, step by step

1. `pnpm install`, then `pnpm dev`, and open http://localhost:3000. The switch at the top right is on "My skin".
2. Open `my-skin.ts`. Work from top to bottom; each time you save, the skin is rebuilt and the page follows.
3. **Section 1, colours.** Fill in `LIGHT`: first `page`, `card`, `text`, `line`, `accent`, `onAccent`. Look at Home and
   Tickets. Then the rest, then `DARK`.
4. **Section 2, shape.** Fonts, text sizes, corners, heights, speed of motion.
5. **Section 3, look.** The filled button, selected item, tabs, outlined buttons, fields, cards, dialogs, notice.
6. **Section 4, frame.** Top bar, menu, page area.
7. **Section 5, material.** Only for glass or other see-through designs.
8. Go through the Components and Compositions pages, in light and dark, and at phone width. Every part is on one of them.
9. Give the skin its own name (below).
10. `pnpm check` and `pnpm build`. Both must pass. Fill in HANDBACK.md.

`webally-glass.ts`, beside your file, is SuprForge's own finished skin. Read it to see how a rich look is made. It is
written in a longer form than `my-skin.ts`; copy ideas from it, not its layout. Choose "SuprForge glass" in the switch to see it.

## What a skin can set

Names in the skin file have no leading `--`. In CSS they do: `sf-accent` is `--sf-accent`.

| Section | Tokens | What they change |
| --- | --- | --- |
| 1 | `sf-bg`, `sf-surface`, `sf-surface-2`, `sf-surface-3`, `sf-overlay` | page, cards, tiles, pop-ups |
| 1 | `sf-fg`, `sf-fg-muted`, `sf-fg-subtle` | text: main, quiet, faint |
| 1 | `sf-border`, `sf-border-strong`, `sf-control-border`, `sf-track`, `sf-ring` | lines, box edges, switch tracks, keyboard focus |
| 1 | `sf-accent…`, `sf-on-accent` | main colour, its hover, tint, link text, and words on it |
| 1 | `sf-success…`, `sf-warning…`, `sf-danger…`, `sf-info…` | statuses: strong, `-soft` ground, `-text`, and words `on-` it |
| 1 | `sf-chart-1` to `sf-chart-6` | chart series |
| 1 | `sf-shadow-1`, `-2`, `-3`, `sf-shadow-overlay` | shadows, small to large |
| 2 | `sf-font-…`, `sf-text-…`, `sf-weight-control` | fonts and sizes |
| 2 | `sf-radius-…`, `sf-control-h-…`, `sf-field-h-md` | corners and heights |
| 2 | `sf-duration-…`, `sf-ease` | motion |
| 3 | `sf-fill…`, `sf-on-fill`, `sf-cta-…` | main button and every filled part. Gradients are allowed |
| 3 | `sf-selected-…` | selected tab, segment, chip |
| 3 | `sf-tab-radius`, `sf-tab-line`, `sf-tabs-line`, `sf-tabs-pad` | tabs as a line or as pills |
| 3 | `sf-outline-…`, `sf-button-…` | outlined and quiet buttons |
| 3 | `sf-field-fill`, `sf-field-shadow` | fields |
| 3 | `sf-surface-sheen`, `sf-surface-shadow` | cards, tables, notices |
| 3 | `sf-dialog-…`, `sf-shadow-menu`, `sf-shadow-dialog` | dialogs and menus |
| 3 | `sf-notice-info-…` | the information notice |
| 4 | `gg-…` | the selected menu entry and the round section icon |
| 4 | `panel`, `dot`, `well-…`, `orb-…`, `card…`, `drawer-…`, `scrim`, `topbar-h`, `rail-w…`, `panel-w` | the frame. In CSS these start with `--wa-` |
| 5 | `opacity`, `blur`, `saturation`, `sheen`, `highlight` | glass |

- `"initial"` means plain: the component keeps its own flat look.
- A value may use another token: `"var(--sf-accent)"`.
- `readable("#8A8A93")` keeps your colour if it can be read on every ground it is used on, and otherwise moves its lightness
  just far enough. Leave `readable` where it is. If a colour comes out different from what you typed, this is why.
- Every token must stay in the file. The build names a missing one and stops.

**Glass** in short: `opacity: 0.7`, `surface: { blur: 24, saturation: 1.6 }`, and see-through `card` and `popup` colours such
as `rgba(255, 255, 255, 0.7)`.

**A web font:** load it in `src/app/layout.tsx` with `next/font` and a `variable`, then name it in section 2:
`"sf-font-sans": "var(--font-yours), system-ui, sans-serif"`. Write it in HANDBACK.md; the font has to be loaded in SuprForge too.

## Name the skin, or add a second one

Take a short name in lower case with dashes, for example `ocean`.

1. File: rename `my-skin.ts` to `definitions/ocean.ts` (or copy it, for a second skin).
2. In that file: `id: "ocean"` and `label: "Ocean"`. The id is the same as the file's name.
3. `src/app/globals.css`: `@import "@solonomous/solonomous-supr-ui/styles/themes/compiled/ocean.css";`, below `webally-glass.css`.
4. `src/shell/skins.ts`: `{ id: "ocean", label: "Ocean" }`, and `DEFAULT_SKIN`.
5. `pnpm build:themes`. After a rename, delete the old `compiled/my-skin.css`.

## What goes back

The skin, new parts in `src/components`, and pages in `src`. List each in HANDBACK.md. Changes to the kit, to settings or to
scripts do not go back.

## Updates from SuprForge

New and corrected shared components arrive in this repository as commits on `main`, by themselves. `git pull` brings them;
then run `pnpm install`. Commit your work often, so that git can put both together. The branch `from-suprforge` holds the
copies as they came: do not commit on it. Do not rewrite the history of `main`.

## When a token is missing

Something cannot be reached from the skin? First search the table above and `theme-engine/material.ts` (`SKIN_TOKENS`).
If it really is not there, do **not** patch the component or the page. Write it in HANDBACK.md: which part, which state, what
it should look like. We add the token to the kit, for every skin.

## Checks

| Command | Finds |
| --- | --- |
| `pnpm check` | everything below, in one go |
| `pnpm check:kit` | a changed shared component |
| `pnpm check:look` | a written colour or style, a restyled kit part, a raw control, another component library, a new part tied to this app |
| `pnpm check:themes` | a missing token, text that is hard to read, CSS that was not rebuilt |
| `pnpm typecheck` | type errors |
| `pnpm build` | that the real app builds |

## Where things are

| Path | What |
| --- | --- |
| `packages/solonomous-supr-ui/theme-engine/definitions/my-skin.ts` | **the skin** |
| `packages/solonomous-supr-ui/src/components`, `compositions` | shared parts. Each has a `.unit.md`: what it is for and what it can do |
| `packages/solonomous-supr-ui/theme-engine` | turns a skin into CSS. Not changed here |
| `src/components` | new parts, made here. The folder starts empty |
| `src/shell` | top bar, menu, skin switch |
| `src/modules`, `src/data` | the example pages and their data |
| `src/gallery` | the examples on the Components and Compositions pages |

Next.js here is version 16. Before changing anything about routing or configuration, read `node_modules/next/dist/docs/`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
