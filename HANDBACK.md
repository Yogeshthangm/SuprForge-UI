# Hand-back

The skin goes back into SuprForge as one file. Fill this in when it is ready, with date and time, such as 28 Dec 2026, 1:20 PM IST.

- Skin name and file (`theme-engine/definitions/….ts`):
- Finished on:
- [ ] `pnpm check` passes
- [ ] `pnpm build` passes
- [ ] Looked at every page and at Components and Compositions, in light, in dark, and at phone width

## Fonts or pictures the skin needs

Name, where it comes from, licence:

## Tokens that were missing

Part, state, what it should look like:

## Changes to pages

File, what, why:

## Reuse

What was looked for in the kit and in open source, and what was written by hand:

---

For SuprForge: copy the definition file into `packages/solonomous-supr-ui/theme-engine/definitions/` of the mono repo, run
`pnpm build:themes` in the kit, import the compiled CSS below `webally-glass.css` in the app, add the skin to the app's
skin switch, run the kit's checks, and open a pull request.
