@AGENTS.md

Written 28 Dec 2026, 3:16 PM IST. Read AGENTS.md in full before the first change. In short:

- **This UI is unthemed on purpose:** plain components on Base UI, with a grey starter skin that is not a design.
- **Whatever design you make, you make as a theme (skin)** that sits on top and gives the entire dashboard its look, light and dark,
  desktop and phone. Never design a page or a component by itself.
- The look lives in the theme file only: `packages/solonomous-supr-ui/theme-engine/definitions/`. "Make the buttons orange" is a value
  there, never a class on a button.
- Before you say that it is done, go through "The theme is finished when" in AGENTS.md. `pnpm check` and `pnpm build` pass.
- Everything made here goes into SuprForge as it is. Use the kit's component names, props and tokens, never your own.
- Search the kit, then open source, before writing a part. A new part goes in `src/components`, plain, reading the tokens.
- Do not change the kit. Do not switch a check off.
