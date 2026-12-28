# SuprForge-UI: how to work here

Written 28 Dec 2026, 3:16 PM IST. These rules hold for every person and every AI agent that works in this repository.

## Read this first: this UI has no theme

**What you see here is an unthemed UI. That is on purpose.** Every component is plain: it has shape and behaviour, built on
Base UI, and no look of its own. The grey, flat "My skin" you see at the start is only an empty starter, not a design. Do not
keep it, match it or "improve" it.

**Whatever design you make here, you make as a theme.** A theme is one file of values that sits on top of Base UI and the plain
components, and it gives **the entire dashboard** its design: top bar, menu, page area, headings, cards, tables, forms, buttons,
tabs, charts, notices, menus, dialogs, light and dark, desktop and phone. All at once, from one place.

- "Theme" and "skin" mean the same thing here. The files and the switch say "skin".
- You never design a page or a component. You design the theme, and every page and component follows.
- A design that shows on one page only, or on one component only, is not a theme and is not finished.
- If the theme is taken away, the plain UI must be left exactly as it was. If it is not, a look went into the wrong place.

The theme is this file, and nearly all your work happens in it:

    packages/solonomous-supr-ui/theme-engine/definitions/my-skin.ts

There is no server and no real data here. The theme goes back into SuprForge, alone, and must work there without a change.
SuprForge has the same components, with the same names, props and tokens: **nobody writes anything again there.** If a change
would work only in this repository, it is the wrong change.

## What you are asked, and what you do

| Someone says | You do | You do not |
| --- | --- | --- |
| "Design the dashboard", "make it look like this picture" | a theme for the whole dashboard ("Make a theme", below) | restyle the page in front of you |
| "Make the buttons orange", "rounder cards", "another font" | change that value in the theme file; it changes everywhere | put a class on the button or card |
| "Make the Tickets page nicer" | improve the theme, so that all pages gain; on the page only the arrangement of kit parts | give Tickets colours of its own |
| "Try another design" | a second theme file ("Name the skin, or add a second one") | overwrite the first, or copy components |
| "Make this card glass, that one solid" | the theme's values for that kind of part, or the part's own `variant` | write a blur in the page |
| "Add a screen" | a page made of kit parts, plain; the theme gives it its look | design the screen |
| "Add a part the kit does not have" | a new plain part that reads the tokens ("Make a new part") | a part with a fixed look |

If a request cannot be done from the theme, say so and write it in HANDBACK.md ("When a token is missing").

## How it fits together

    Base UI            behaviour: focus, keyboard, pop-ups, screen readers. It has no look at all.
      ↓
    Shared kit         packages/solonomous-supr-ui/src: Button, Card, Table, Dialog and so on. Unthemed: shape,
                       variants, sizes, states. Every colour, corner, shadow and font is a token, never a value.
      ↓
    Theme (skin)       one file of values for those tokens, light and dark. THIS IS WHAT YOU MAKE.
      ↓
    Pages              src/: put kit parts together. A page has no look of its own.

1. A component says `bg-fill text-on-fill`. It never says which colour that is.
2. Tailwind turns the class into a token: `bg-fill` reads `--sf-fill`.
3. The theme says what the token is: `"sf-fill": "linear-gradient(...)"`.
4. `pnpm dev` or `pnpm build:themes` turns the theme file into CSS:
   `packages/solonomous-supr-ui/src/styles/themes/compiled/my-skin.css`, all under `html[data-brand="my-skin"]`.
5. The switch in the top bar sets `data-brand` on `<html>`. The moon or sun sets `data-theme` to light or dark.

One value changed in the theme therefore shows in every part, on every page. That is the whole idea; keep it that way.

## Make a theme, step by step

**1. Start.** `pnpm install`, then `pnpm dev`, and open http://localhost:3000. The switch at the top right is on "My skin". Open
`my-skin.ts` beside it. Each time you save, the theme is built again and the page follows; the terminal says what is wrong.

**2. Decide the design before you write values.** From the brief, picture or reference, write down in a few lines:

- the idea in one sentence, and what it must never look like,
- the grounds: page, card, tile, pop-up, for light and for dark,
- one main colour, and at most one second colour with a clear job (for example: teal acts, orange marks where you are),
- fonts for text and for headings; corners (sharp, soft, pill); depth (flat, soft shadow, glass) and how much of it,
- where gradients or glass are allowed, and where not. Restraint reads better: solid surfaces, with the effect on a few parts.

Put these lines in the comment at the top of the theme file, in place of the one there. They are the design's rules, and they
travel with it. A reference gives you ideas: take its mood, never its logo, pictures or licensed fonts.

**3. Try it on Home first.** Fill in section 1, `LIGHT`: `page`, `pageQuiet`, `card`, `text`, `line`, `accent`, `onAccent`. Then the
main button in section 3 and the corners in section 2. Look at Home. If someone has to approve the direction, show it now, best
as two variants (two theme files), before the rest is done.

**4. Take it through the whole dashboard.** Go down "The dashboard, area by area" below. Every row is decided by you, not left at
the starter's grey. Look at the pages it names after each area.

**5. Do dark as a design of its own.** Fill in `DARK`. It is not light turned over: grounds go lighter as they come nearer, the main
colour is usually lighter and `onAccent` often dark, and shadows show less, so lines and lighter grounds carry the depth. The
components' look (`look`) can differ in dark: write `{ ...look, "sf-cta-bg": "…" }` in the `dark` block at the end of the file.

**6. Look at every part.** The Components and Compositions pages show all of them. Hover, press Tab for the focus line, open the
menus and dialogs, see the disabled and error states.

**7. Name it** ("Name the skin, or add a second one").

**8. Prove it.** Everything in "The theme is finished when" holds. Fill in HANDBACK.md.

`webally-glass.ts`, beside your file, is SuprForge's own finished theme. Choose "SuprForge glass" in the switch to see how far a theme
can go. It is written in a longer form than `my-skin.ts`; take ideas from it, not its layout, and do not change it.

## The dashboard, area by area

What gives each area its look. Names have no leading `--` in the theme file; in CSS they do (`sf-accent` is `--sf-accent`).
Names without `sf-` belong to the frame, section 4, and start with `--wa-` in CSS. "Colours" are the plain names in `LIGHT` and `DARK`.

| Area | Where to look | What sets it |
| --- | --- | --- |
| Ground behind the top bar and the menu | every page | colour `pageQuiet` (`panel`) |
| Page area | every page | colour `page` (`sf-bg`); its dots `dot`; a soft light in its corner `well-highlight`; its edge `line`; its corner `sf-radius-overlay` |
| Search, workspace and user pills | top bar | `control-bg`, `line` |
| "New" button, avatar | top bar | `sf-cta-bg`, `sf-cta-fg`, `sf-cta-border`, `sf-cta-shadow` |
| **Selected menu entry**, pressed menu button | menu | `sf-cta-bg-hover`, `sf-cta-shadow-hover`, words `sf-cta-fg`, corner `sf-radius-nav` |
| Round section icon | beside the menu | `gg-bg`, `gg-fg`, `gg-shadow` |
| Font of the frame | top bar, menu | `font-shell` |
| Menu on a phone or tablet, and the dim behind it | narrow window | `drawer-…`, `scrim`, `scrim-backdrop` |
| Page title, card titles, big figures | every page | `sf-font-display`, `sf-text-2xl`, `sf-text-base` |
| Cards and panels | Home, Tickets | colour `card`; `sf-border-subtle`, `sf-shadow-1`, `sf-radius-card`, `sf-surface-sheen` |
| Key figures | Home | `sf-panel`, `sf-shadow-1`, `sf-radius-card`, `sf-surface-sheen` |
| Charts | Home, Components | `sf-chart-1` to `-6`, `sf-accent`, status colours |
| Notices | Home, Components | status colours; information: `sf-notice-info-…`; `sf-surface-sheen`, `sf-surface-shadow` |
| Tables | Tickets, List | colour `card`, `line`; `sf-surface-shadow`, `sf-surface-sheen`, `sf-radius-surface`; head and hover: colour `cardQuiet` |
| Board columns and tiles | Tickets, Board | colour `cardQuiet` |
| Badges, statuses | Tickets | `sf-success…`, `sf-warning…`, `sf-danger…`, `sf-info…`; plain ones: colour `cardStrong` |
| Main buttons | every page | `sf-fill`, `sf-fill-hover`, `sf-on-fill`, `sf-fill-shadow`, `sf-radius-button`, `sf-control-h-…` |
| Outlined, secondary and quiet buttons | dialogs, Components | `sf-outline-…`, `sf-button-…` |
| Fields | Settings | `sf-field-fill`, `sf-field-shadow`, colour `controlLine`, `sf-radius-control`, `sf-field-h-md` |
| Checkbox, switch, radio, progress | Settings | `sf-fill`, `sf-on-fill`, `sf-track`, `sf-accent`, `sf-accent-text` |
| Tabs, segments, chips | Components | `sf-tab-…`, `sf-tabs-…`, `sf-selected-…`, `sf-chip` |
| Menus and pop-ups | the switch, user menu | colour `popup`; `sf-shadow-menu`, `sf-radius-menu`; the row under the pointer `sf-accent-soft` |
| Dialogs | "New ticket" | `sf-dialog-bg` (else colour `popup`), `sf-shadow-dialog`, `sf-radius-dialog` |
| Keyboard focus | press Tab | `sf-ring` |
| Motion | hover, dialogs | `sf-duration-…`, `sf-ease` |

**Good to know**

- **`"initial"` means plain:** the component keeps its own flat look. Write a value to give it one.
- A value may use another token: `"var(--sf-accent)"`. Change the source, and all follow.
- **`readable("#8A8A93")`** keeps your colour if it can be read on every ground it is used on, and otherwise moves its lightness just
  far enough. Leave `readable` where it is. If a colour comes out different from what you typed, this is why.
- **The menu, the page and the cards share their text colours.** So in one mode all grounds are light, or all are dark. A dark menu
  beside a light page does not build (`no lightness of any candidate reaches its pairs`). If the design needs it, ask for tokens.
- **Words on a gradient** are checked along the whole gradient, also for hover, and `sf-cta-fg` is one colour for both. Pick stops that
  all carry it. White needs fairly deep stops.
- **`sf-surface-sheen` is a layer over cards, tables, figures and notices.** Build it from solid colours, such as
  `linear-gradient(180deg, var(--sf-surface-2), var(--sf-surface) 40%)`; see-through stops do not pass the check in a solid theme. It also
  covers the ground of notices: a notice then shows its meaning by its line and words.
- **Pill corners** (`sf-radius-control: "999px"`) reach text areas too. For pill buttons with calmer fields, set `sf-radius-button` only.
- **Neighbouring chart colours** must differ clearly, in light and in dark. The build says which two do not.
- Every token must stay in the file. The build names a missing one and stops.
- These are in the file for SuprForge's other screens and change nothing here; give them values that fit your design all the same:
  `gg-bg-strong`, `gg-shadow-strong`, `gg-tone…`, `orb-…`, `card…`, `landing-…`, `tooltip-…`, `topbar-h`, `rail-w…`, `panel-w`, `well-gap`,
  `well-radius`, `hnav-…`, `dot-grid`, `shell-ease`, `font-landing`. The sizes of the frame are fixed; leave them.
- The red mark beside the name is SuprForge's logo. It does not follow the theme.

**Finer control: optional tokens.** Many parts read more tokens, which need not be there. For example `sf-table-head-bg`,
`sf-table-row-hover`, `sf-kpi-shadow`, `sf-kpi-value-size`, `sf-card-title-size`, `sf-card-header-padding`, `sf-badge-weight`,
`sf-menu-item-radius`, `sf-page-title-size`, `sf-progress-h`. In a component they look like `var(--sf-table-head-bg,var(--sf-surface-2))`:
the first is the optional token, the second is what holds without it. Add the ones you need to `look`. To list them all:

```sh
grep -rhoE "var\(--sf-[a-z0-9-]+," packages/solonomous-supr-ui/src --include=*.tsx --include=*.ts | sort -u
```

Do not add a name that no component reads. The checks do not know every optional colour, so look yourself that its words can be read.

**Glass.** In section 5 `opacity: 0.7` and `{ blur: 24, saturation: 1.6 }` for `surface` and the `roles`, with see-through `card` and `popup`
colours such as `rgba(255, 255, 255, 0.7)`. Menus and pop-ups then blur what is behind them; dialogs do with `sf-dialog-backdrop`,
main buttons with `sf-fill-backdrop`. Keep the phone
menu solid: `"drawer-bg": c.page`. Text must be readable through the glass; the check says where it is not.

**A web font.** Load it in `src/app/layout.tsx` with `next/font` and a `variable`, then name it in section 2:
`"sf-font-sans": "var(--font-yours), system-ui, sans-serif"`. Write it in HANDBACK.md; the font has to be loaded in SuprForge too.

## The theme is finished when

- [ ] every row of the table above was decided for this design, and nothing still has the starter's grey by accident
- [ ] Home, Projects, Tickets (Board and List), Deployments, People, Settings, Components and Compositions look like one design
- [ ] light and dark are both designed, and both were looked at on all of these pages
- [ ] it was looked at 390 px wide, with the menu open
- [ ] hover, focus, selected, disabled, error, empty and loading states fit the design
- [ ] an open menu, an open dialog and a table with ticked rows fit the design
- [ ] the switch to "SuprForge glass" and back leaves no trace of your design in the other theme
- [ ] `git status` shows changes only in the theme file, its compiled CSS, `skins.ts` and `globals.css`, and pages or new parts you were
      asked for
- [ ] the design's rules stand at the top of the theme file
- [ ] `pnpm check` and `pnpm build` pass, and HANDBACK.md is filled in

An agent that cannot open a browser says so in its report. It does not tick what it has not looked at.

## Rules

**Do**

- Make every design as a theme, and set the look in the theme file only.
- Design the entire dashboard, never one page. Give every colour for light **and** dark.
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

## Name the skin, or add a second one

Take a short name in lower case with dashes, for example `ocean`.

1. File: rename `my-skin.ts` to `definitions/ocean.ts` (or copy it, for a second skin).
2. In that file: `id: "ocean"` and `label: "Ocean"`. The id is the same as the file's name.
3. `src/app/globals.css`: `@import "@solonomous/solonomous-supr-ui/styles/themes/compiled/ocean.css";`, below `webally-glass.css`.
4. `src/shell/skins.ts`: `{ id: "ocean", label: "Ocean" }`, and `DEFAULT_SKIN`.
5. `pnpm build:themes`. After a rename, delete the old `compiled/my-skin.css`.

If the build then says that `compiled/<name>.css` is not found although the file is there, delete the folder `.next` and build again.

## What goes back

The skin, new parts in `src/components`, and pages in `src`. List each in HANDBACK.md. Changes to the kit, to settings or to
scripts do not go back.

## Updates from SuprForge

New and corrected shared components arrive in this repository as commits on `main`, by themselves. `git pull` brings them;
then run `pnpm install`. Commit your work often, so that git can put both together. The branch `from-suprforge` holds the
copies as they came: do not commit on it. Do not rewrite the history of `main`.

## When a token is missing

Something cannot be reached from the skin? First search the table above, the
optional tokens, and `theme-engine/material.ts` (`SKIN_TOKENS`).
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
| `packages/solonomous-supr-ui/theme-engine/definitions/my-skin.ts` | **the theme (skin)** |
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
