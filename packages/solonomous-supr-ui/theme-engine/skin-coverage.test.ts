/**
 * Plain components, a skin on top (owner rule, 28 Dec 2026; AGENTS.md "One look, from the skin"). These tests hold for
 * every skin the theme build registers, also one added later, and name none: a skin states the whole set of skin
 * tokens, the components read every one of them, and no component paints a look of its own.
 */
import fs from "node:fs"
import path from "node:path"

import { describe, expect, it } from "vitest"

import { parseCss, resolveContext } from "./css-model.ts"
import { SKIN_TOKENS, type ThemeDefinition } from "./material.ts"
import { compile, DEFAULTS, PKG } from "./pipeline.ts"

const SRC = path.join(PKG, "src")
const definitions = await Promise.all(
  DEFAULTS.definitions.map(async (file) => {
    const exported = (await import(file)) as Record<string, unknown>
    const def = Object.values(exported).find(
      (value): value is ThemeDefinition =>
        typeof value === "object" && value !== null && "brands" in value
    )
    if (!def) throw new Error(`${file} exports no theme definition`)
    return def
  })
)

/** The kit's own sources: components, compositions and the base stylesheet, without tests. */
const sources = fs
  .readdirSync(SRC, { recursive: true, encoding: "utf8" })
  .filter(
    (file) =>
      (/\.tsx?$/.test(file) && !/\.test\.tsx?$/.test(file)) ||
      file === path.join("styles", "base.css")
  )
  .filter((file) => !file.includes("__tests__"))
  .map((file) => ({
    file: file.split(path.sep).join("/"),
    text: fs.readFileSync(path.join(SRC, file), "utf8"),
  }))
const all = sources.map(({ text }) => text).join("\n")

const contextOf = (def: ThemeDefinition, css: string, index: number) => {
  const { theme, brand } = def.contexts[index]!
  return resolveContext(parseCss(css), { theme, brand })
}

describe("every registered skin covers the plain components", () => {
  it("each definition file is registered in the theme build", () => {
    const dir = path.join(PKG, "theme-engine/definitions")
    expect(
      DEFAULTS.definitions.map((file) => path.basename(file)).sort()
    ).toEqual(
      fs
        .readdirSync(dir)
        .filter((file) => file.endsWith(".ts"))
        .sort()
    )
  })

  describe.each(definitions.map((def) => [def.id, def] as const))(
    "%s",
    (_, def) => {
      const { css } = compile(def)
      const stated = def.brands.some((brand) =>
        SKIN_TOKENS.some((token) => token in brand.light.props)
      )
      it.each(
        def.contexts.map((context, index) => [context.label, index] as const)
      )(
        "%s: all skin tokens, or none in a file of its own",
        (_label, index) => {
          const context = contextOf(def, css, index)
          const missing = SKIN_TOKENS.filter(
            (token) => !(`--${token}` in context)
          )
          // a skin over another file (`scope`) would let that file's look through; half a skin leaves components behind
          if (def.scope || stated) expect(missing).toEqual([])
          else expect(missing).toHaveLength(SKIN_TOKENS.length)
        }
      )
    }
  )
})

describe("one value changed in a skin reaches everything that reads it", () => {
  const skins = definitions.filter((def) =>
    def.brands[0]!.light.props["sf-fill"]?.toString().startsWith("var(")
  )
  it("some registered skin gives the components a look", () => {
    expect(skins.length).toBeGreaterThan(0)
  })
  it.each(skins.map((def) => [def.id, def] as const))("%s", (_, def) => {
    const { css } = compile(def)
    const source = def.brands[0]!.light.props["sf-fill"]!.toString().slice(
      4,
      -1
    )
    const changed = css.replaceAll(
      new RegExp(`${source}: [^;]+;`, "g"),
      `${source}: rebeccapurple;`
    )
    for (const index of def.contexts.keys()) {
      expect(contextOf(def, css, index)["--sf-fill"]).not.toContain(
        "rebeccapurple"
      )
      expect(contextOf(def, changed, index)["--sf-fill"]).toBe("rebeccapurple")
    }
  })
})

describe("the components are plain", () => {
  it.each(SKIN_TOKENS)("--%s is read by a component", (token) => {
    expect(all).toMatch(new RegExp(`var\\(--${token}[,)]`))
  })

  /** Where a component may name a colour itself. Anything else reads a token. */
  const ALLOWED: Record<string, { pattern: RegExp; why: string }> = {
    "components/command-palette.tsx": {
      pattern: /bg-black\/50/g,
      why: "the dim behind the palette; the skin adds its blur",
    },
    "components/overlay-shared.ts": {
      pattern: /bg-black\/40/g,
      why: "the dim behind a modal",
    },
  }
  const strip = (text: string) =>
    text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|\s)\/\/.*$/gm, "$1")
  const COLOUR =
    /#(?!0{4}\b|0{8}\b)(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![\w-])|\b(?:rgba?|hsla?|oklch|oklab)\(\s*[\d.]|\b(?:bg|text|border|ring|fill|stroke|from|via|to|shadow|outline|divide)-(?:white|black|(?:red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|slate|gray|zinc|neutral|stone)-\d{2,3})(?:\/\d+)?/gi

  const components = sources.filter(({ file }) =>
    /^(components|compositions)\//.test(file)
  )
  it("types no colour of its own", () => {
    const found = components.flatMap(({ file, text }) => {
      const code = strip(text)
      const rest = ALLOWED[file]
        ? code.replace(ALLOWED[file].pattern, "")
        : code
      return (rest.match(COLOUR) ?? []).map((colour) => `${file}: ${colour}`)
    })
    expect(found).toEqual([])
  })
  it("paints a filled control with the skin's fill, never the flat accent", () => {
    const found = components.flatMap(({ file, text }) =>
      strip(text)
        .split("\n")
        .filter(
          (line) =>
            /\bbg-accent(?![\w-])/.test(line) &&
            /\btext-(on-accent|accent-fg)(?![\w-])/.test(line)
        )
        .map((line) => `${file}: ${line.trim()}`)
    )
    expect(found).toEqual([])
  })
})
