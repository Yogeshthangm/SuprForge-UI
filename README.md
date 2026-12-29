# SuprForge UI

Written 28 Dec 2026, 3:16 PM IST.

The SuprForge dashboard with every shared component and example data, **without a theme**. The components are plain on purpose. A
design is made as a **theme** (skin): one file that sits on top and gives the entire dashboard its look.
No server, no sign-in, no database, no keys.

## Start

You need [Node.js](https://nodejs.org) 22.18 or newer and [pnpm](https://pnpm.io/installation) 12.

```sh
pnpm install
pnpm dev
```

Open http://localhost:3000.

## Make the theme

Change this one file. The page follows each time you save:

    packages/solonomous-supr-ui/theme-engine/definitions/my-skin.ts

At the top right, choose the theme and light or dark. **Components** in the menu shows every part.

How it works, step by step, and what not to do: [AGENTS.md](AGENTS.md). AI agents read the same file (Claude Code through
`CLAUDE.md`).

## Before you hand it over

```sh
pnpm check
pnpm build
```

Both must pass. Then fill in [HANDBACK.md](HANDBACK.md).

After `pnpm build`, `pnpm start` shows the built app at http://localhost:3000.

Licences of the open source used: [THIRD-PARTY.md](THIRD-PARTY.md). The rest is Solonomous's own and private.
