/**
 * Validate → compile → re-validate the compiled CSS as a browser would resolve it. Build-time only (no app imports it).
 *
 * `node theme-engine/pipeline.ts [--strict] [--check] [--definitions a.ts,b.ts] [--out dir] [--reports dir]` runs the
 * compile and validation gates (build.ts runs these plus the equivalence gate). The validation report is ALWAYS
 * written. Diagnostic mode (default) prints failures and exits 0; `--strict` exits 1 on any schema, contract,
 * contrast, material-syntax, opaque-fallback or density failure; `--check` compiles in memory, writes no CSS and
 * fails (exit 1) when a committed compiled file differs from what the definitions produce.
 */
import fs from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"
import { parseArgs } from "node:util"

import {
  COLOUR_RE,
  evalColorMix,
  over,
  parseColour,
  parseCss,
  resolveContext,
  rgbaCss,
  saturate,
  wcag,
  type Rgba,
} from "./css-model.ts"
import {
  deltaE_OK,
  explainIssues,
  OklchSchema,
  toOklch,
  validateTokens,
} from "./engine.ts"
import { maxSrgbChroma } from "./inputs/aio2-ui-tokens-core/src/oklch.ts"
import {
  AA_DERIVED_MARGIN,
  CHART_DELTA_E_MIN,
  GRADIENT_LABEL_INSET,
  CONTRACT_COLOURS,
  CONTRACT_DENSITY,
  CONTRACT_OTHER,
  CONTRACT_RADIUS,
  CONTRACT_RADIUS_ROLES,
  KILL_SWITCHES,
  RADIUS_PRESETS,
  SKIN_TOKENS,
  isAa,
  requiredPairs,
  type Brand,
  type Filter,
  type Literal,
  type ThemeDefinition,
} from "./material.ts"

export const PKG = path.resolve(import.meta.dirname, "..")
/**
 * Every skin in `definitions/`: these first and in this order (it keeps the report's sections in place), then any other
 * file by name. So a new skin is one file dropped into the folder.
 */
function definitionFiles(): string[] {
  const dir = path.join(PKG, "theme-engine/definitions")
  const first = [
    "atlas.ts",
    "webally-glass.ts",
    "suprworks.ts",
    "playzport.ts",
    "solonomous-supr.ts",
  ]
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".ts"))
  return [
    ...first.filter((f) => files.includes(f)),
    ...files.filter((f) => !first.includes(f)).sort(),
  ].map((f) => path.join(dir, f))
}

export const DEFAULTS = {
  out: path.join(PKG, "src/styles/themes/compiled"),
  reports: path.join(PKG, "theme-engine/reports"),
  definitions: definitionFiles(),
  fixtures: path.join(PKG, "theme-engine/fixtures/hand-ported"),
  approved: path.join(PKG, "theme-engine/approved-differences.json"),
}
/**
 * The library base layer every app loads with the theme. Its kill switch (`[data-material='flat']`,
 * `[data-reduce-transparency]`, `prefers-reduced-transparency`) nulls the --sf-mat-* recipe and makes --sf-overlay solid,
 * so validation resolves the kill-switch contexts from the compiled theme AND base.css, as a browser does.
 */
const BASE_CSS = fs.readFileSync(path.join(PKG, "src/styles/base.css"), "utf8")
/** The theme as the browser cascades it: compiled CSS plus the base layer's custom-property rules. */
const withBase = (css: string) => `${css}\n${BASE_CSS}`

// ── values ─────────────────────────────────────────────────────────────────
// 3/6/8-digit hex only: `#0000` (the contract's zero highlight shadow) is kept as written.
const COLOUR =
  /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3})\b|rgba?\([^)]*\)|oklch\([^)]*\)/gi
const oklchIn = (s: string) => s.replace(COLOUR, (c) => toOklch(c))
const stripComments = (s: string) => s.replace(/\s*\/\*.*?\*\//g, "").trim()

function literal(v: Literal, brand: Brand, mode: "light" | "dark"): string {
  if (typeof v !== "string") {
    const lit = brand.core[mode].color.ramps[v.ramp]?.[v.step as never] as
      string | undefined
    if (!lit) throw new Error(`${brand.id}: no ramp step ${v.ramp}-${v.step}`)
    return `${lit} /* ${v.ramp}-${v.step} */`
  }
  return oklchIn(v)
}

const num = (x: number, d = 4) => String(+x.toFixed(d))
export const filterCss = (f: Filter) =>
  f.blur === 0
    ? "none"
    : [
        `blur(${f.blur}px)`,
        f.saturation !== undefined && f.saturation !== 1
          ? `saturate(${f.saturation})`
          : "",
        f.brightness !== undefined && f.brightness !== 1
          ? `brightness(${f.brightness})`
          : "",
      ]
        .filter(Boolean)
        .join(" ")

function materialLines(
  m: NonNullable<Brand["light"]["material"]>,
  brand: Brand,
  mode: "light" | "dark"
): string[] {
  const out: string[] = []
  if (m.opacity !== undefined) out.push(`  --sf-mat-opacity: ${m.opacity};`)
  if (m.surface) out.push(`  --sf-mat-backdrop: ${filterCss(m.surface)};`)
  for (const role of ["chrome", "panel", "control", "scrim"] as const)
    if (m.roles?.[role])
      out.push(`  --sf-mat-backdrop-${role}: ${filterCss(m.roles[role]!)};`)
  if (m.sheen !== undefined)
    out.push(
      `  --sf-mat-sheen: ${m.sheen === "none" ? "none" : `linear-gradient(${m.sheen.angle}deg, ${stripComments(literal(m.sheen.from, brand, mode))}, ${stripComments(literal(m.sheen.to, brand, mode))} ${m.sheen.toStop}%)`};`
    )
  if (m.highlight !== undefined)
    out.push(
      `  --sf-mat-highlight: ${m.highlight === "none" ? "0 0 #0000" : `inset 0 ${m.highlight.y}px 0 ${stripComments(literal(m.highlight.color, brand, mode))}`};`
    )
  if (m.border !== undefined)
    out.push(`  --sf-mat-border: ${literal(m.border, brand, mode)};`)
  return out
}

// ── backgrounds and contrast ───────────────────────────────────────────────
const col = (s: string | undefined): Rgba | null =>
  s ? parseColour(stripComments(evalColorMix(s))) : null
const satOf = (filter: string | undefined) => {
  const m = /saturate\(([\d.]+)(%?)\)/.exec(filter ?? "")
  return m ? (m[2] ? +m[1]! / 100 : +m[1]!) : 1
}
const lum = (x: Rgba) => 0.2126 * x.r + 0.7152 * x.g + 0.0722 * x.b
const varName = (name: string) =>
  name.startsWith("wa-") || name.startsWith("sf-")
    ? `--${name}`
    : `--sf-${name}`

/**
 * A colour as a browser paints it into an 8-bit RGBA surface: each colour channel rounded to 8 bits, the alpha kept as
 * a float and every composite rounded again (GPU rasterisation, Chrome's default path: float blending, 8-bit result).
 * Contrast is computed on painted colours, as axe (which rounds the computed colour to 8 bits) and the pixel probes see
 * them.
 */
const q8 = (x: number) => Math.round(Math.min(1, Math.max(0, x)) * 255) / 255
export const paint = (c: Rgba): Rgba => ({
  r: q8(c.r),
  g: q8(c.g),
  b: q8(c.b),
  a: c.a,
})
/** `top` painted over an opaque painted `back` (one compositing step into the 8-bit surface). */
export const paintOver = (top: Rgba, back: Rgba): Rgba =>
  paint(over(paint(top), paint(back)))

/**
 * The colours a label on a gradient fill can sit on: the gradient sampled at GRADIENT_LABEL_INSET and 1 − inset of its
 * line, plus every interior stop between them (CSS stop positions; missing ones spread evenly). Between samples the
 * interpolation is monotonic per channel, so the samples bound it. Interpolated premultiplied in sRGB (the browser
 * interpolates oklch stops in OKLab; within 5 % of a stop the two differ by under one 8-bit step).
 */
function gradientSamples(
  value: string,
  inset: number
): { at: string; c: Rgba }[] {
  const stops: { c: Rgba; p: number | null }[] = []
  for (const m of value.matchAll(
    new RegExp(`(${COLOUR_RE.source})(?:\\s+(-?[\\d.]+)%)?`, "gi")
  )) {
    const c = parseColour(m[1]!)
    if (c) stops.push({ c, p: m[2] === undefined ? null : +m[2] / 100 })
  }
  if (stops.length < 2) return stops.map((s) => ({ at: "stop", c: s.c }))
  stops[0]!.p ??= 0
  stops[stops.length - 1]!.p ??= 1
  for (let i = 1; i < stops.length - 1; i++) {
    if (stops[i]!.p !== null) continue
    const j = stops.findIndex((s, k) => k > i && s.p !== null)
    const a = stops[i - 1]!.p!,
      b = stops[j]!.p!
    for (let k = i; k < j; k++)
      stops[k]!.p = a + ((b - a) * (k - i + 1)) / (j - i + 1)
  }
  const at = (t: number): Rgba => {
    const k = Math.max(
      0,
      stops.findIndex(
        (s, i) => i < stops.length - 1 && t >= s.p! && t <= stops[i + 1]!.p!
      )
    )
    const s0 = stops[k]!,
      s1 = stops[k + 1]!
    const u = s1.p! === s0.p! ? 0 : (t - s0.p!) / (s1.p! - s0.p!)
    const a = s0.c.a + (s1.c.a - s0.c.a) * u
    const mix = (x: "r" | "g" | "b") =>
      a === 0
        ? 0
        : (s0.c[x] * s0.c.a + (s1.c[x] * s1.c.a - s0.c[x] * s0.c.a) * u) / a
    return { r: mix("r"), g: mix("g"), b: mix("b"), a }
  }
  const pct = (t: number) => `${+(t * 100).toFixed(1)}%`
  return [
    { at: pct(inset), c: at(inset) },
    ...stops
      .filter((s) => s.p! > inset && s.p! < 1 - inset)
      .map((s) => ({ at: `stop ${pct(s.p!)}`, c: s.c })),
    { at: pct(1 - inset), c: at(1 - inset) },
  ]
}
/** WCAG ratio of `fg` (composited over `bg` when translucent) on `bg`, both as painted. */
export const paintedRatio = (fg: Rgba, bg: Rgba) => {
  const b = paint({ ...bg, a: 1 })
  return wcag(fg.a < 1 ? paintOver(fg, b) : paint(fg), b)
}

/** The theme's painted backdrops as opaque colours (each a layer or a stack of layers, painted in turn over --sf-bg). */
function backdropColours(
  def: ThemeDefinition,
  ctx: Record<string, string>,
  bg: Rgba
): { label: string; c: Rgba }[] {
  return (def.backdrops?.(ctx) ?? [ctx["--sf-bg"]!]).flatMap((layer, i) => {
    const stack = (Array.isArray(layer) ? layer : [layer]).map((x) => col(x))
    if (stack.some((x) => !x)) return []
    return [
      {
        label: `backdrop ${i + 1}`,
        c: stack.reduce<Rgba>((acc, x) => paintOver(x!, acc), paint(bg)),
      },
    ]
  })
}

/** Every opaque colour a named background can present (labelled), resolved in a context. */
export function backgrounds(
  def: ThemeDefinition,
  ctx: Record<string, string>,
  name: string
): { label: string; c: Rgba }[] {
  const bg = col(ctx["--sf-bg"])
  if (!bg) return []
  const surface = col(ctx["--sf-surface"])
  const surfaceSolid =
    surface && surface.a < 1
      ? paintOver(surface, bg)
      : surface && paint(surface)
  if (name === "glass") {
    if (!surface) return []
    const opacity = Number(ctx["--sf-mat-opacity"] ?? 1)
    const s = satOf(ctx["--sf-mat-backdrop"])
    const backs = backdropColours(def, ctx, bg).map((b) =>
      paint(saturate(b.c, s))
    )
    const fills = backs
      .map((b) => paintOver({ ...surface, a: surface.a * opacity }, b))
      .sort((a, b) => lum(a) - lum(b))
    if (!fills.length) return []
    const out = [
      { label: "glass (darkest backdrop)", c: fills[0]! },
      { label: "glass (lightest backdrop)", c: fills[fills.length - 1]! },
    ]
    const peak = col(
      (/linear-gradient\([^,]+,\s*((?:oklch|rgba?)\([^)]*\)|#[0-9a-f]+)/i.exec(
        ctx["--sf-mat-sheen"] ?? ""
      ) ?? [])[1]
    )
    if (peak)
      out.push({
        label: "glass + sheen peak",
        c: paintOver(peak, fills[fills.length - 1]!),
      })
    return out
  }
  const layered = def.layers?.[name]
  if (layered) {
    // A named composite (e.g. the drawer over the scrim over any page colour): darkest and lightest stack, as painted.
    const stacks = layered(ctx)
      .flatMap((stack, i) => {
        const cs = stack.map((x) => col(x))
        return cs.some((x) => !x)
          ? []
          : [
              {
                label: `${name} over layer stack ${i + 1}`,
                c: cs.reduce<Rgba>((acc, x) => paintOver(x!, acc), paint(bg)),
              },
            ]
      })
      .sort((a, b) => lum(a.c) - lum(b.c))
    return stacks.length > 1 ? [stacks[0]!, stacks[stacks.length - 1]!] : stacks
  }
  if (name === "backdrop") {
    // Text painted straight on the page decoration (the shell well and gutter): its darkest and lightest backdrop.
    const backs = backdropColours(def, ctx, bg).sort(
      (a, b) => lum(a.c) - lum(b.c)
    )
    if (!backs.length) return []
    return backs.length === 1
      ? [{ label: "backdrop", c: backs[0]!.c }]
      : [
          { label: `backdrop (darkest: ${backs[0]!.label})`, c: backs[0]!.c },
          {
            label: `backdrop (lightest: ${backs[backs.length - 1]!.label})`,
            c: backs[backs.length - 1]!.c,
          },
        ]
  }
  const raw = ctx[varName(name)]
  if (raw === undefined) return []
  const value = stripComments(evalColorMix(raw))
  const isGradient = /gradient\(/.test(value)
  // A gradient fill is sampled where a label can sit (gradientSamples); a plain colour is itself.
  const samples = isGradient
    ? gradientSamples(value, GRADIENT_LABEL_INSET).map((s) => ({
        tag: `${name} at ${s.at}`,
        c: s.c,
      }))
    : (value.match(COLOUR_RE) ?? [])
        .map((x) => parseColour(x))
        .filter((x): x is Rgba => !!x)
        .map((c) => ({ tag: name, c }))
  const out: { label: string; c: Rgba }[] = []
  // A translucent fill can sit on the page background, on a surface, or on any painted backdrop (e.g. a landing card
  // on the dotted well); the darkest and lightest of those bound what it presents.
  const pbg = paint(bg)
  const backs = backdropColours(def, ctx, bg).filter(
    (b) => b.c.r !== pbg.r || b.c.g !== pbg.g || b.c.b !== pbg.b
  )
  samples.forEach(({ tag, c }) => {
    if (c.a >= 1) out.push({ label: tag, c: paint(c) })
    else {
      out.push({ label: `${tag} over bg`, c: paintOver(c, bg) })
      if (surfaceSolid)
        out.push({
          label: `${tag} over surface`,
          c: paintOver(c, surfaceSolid),
        })
      const composites = backs
        .map((b) => ({ label: `${tag} over ${b.label}`, c: paintOver(c, b.c) }))
        .sort((a, b) => lum(a.c) - lum(b.c))
      if (composites.length)
        out.push(
          composites[0]!,
          ...(composites.length > 1 ? [composites[composites.length - 1]!] : [])
        )
    }
  })
  return out
}

const pairsOf = (def: ThemeDefinition) => [
  ...requiredPairs(),
  ...(def.extraPairs ?? []),
]

// ── AA-safe derivation ─────────────────────────────────────────────────────
export interface Derivation {
  context: string
  token: string
  from: string
  to: string
  deltaL: number
  worst: string
  ratio: number
}

/**
 * @param ctxs the context as normally resolved plus the same context under each kill switch (labelled), so the value
 *   passes every pair with and without the material.
 */
function solveAa(
  def: ThemeDefinition,
  ctxs: { label: string; ctx: Record<string, string> }[],
  ctxLabel: string,
  token: string,
  candidates: string[]
): { css: string; d: Derivation } {
  const pairs = pairsOf(def).filter((p) => p.fg === token)
  if (!pairs.length)
    throw new Error(
      `${def.id} ${ctxLabel}: --${token} is AA-derived but no contrast pair names it`
    )
  const targets = ctxs.flatMap(({ label, ctx }) =>
    pairs.flatMap((p) =>
      p.on.flatMap((n) =>
        backgrounds(def, ctx, n).map((b) => ({
          label: label ? `${b.label} (${label})` : b.label,
          c: b.c,
          min: p.min,
        }))
      )
    )
  )
  if (!targets.length)
    throw new Error(
      `${def.id} ${ctxLabel}: --${token}: no background resolved for its pairs`
    )
  const score = (c: Rgba, margin: number) => {
    let worst = { label: "", ratio: Infinity, margin: Infinity }
    for (const t of targets) {
      const r = paintedRatio(c, t.c)
      if (r - t.min < worst.margin)
        worst = { label: t.label, ratio: r, margin: r - t.min }
    }
    return { ok: worst.margin >= margin, worst }
  }
  let best: {
    css: string
    dL: number
    from: string
    worst: string
    ratio: number
  } | null = null
  for (const cand of candidates) {
    const lit = stripComments(cand)
    const base = col(lit)
    if (!base)
      throw new Error(
        `${def.id} ${ctxLabel}: --${token}: unparsable candidate ${cand}`
      )
    const s0 = score(base, 0)
    if (s0.ok)
      return {
        css: cand,
        d: {
          context: ctxLabel,
          token,
          from: lit,
          to: lit,
          deltaL: 0,
          worst: s0.worst.label,
          ratio: +s0.worst.ratio.toFixed(2),
        },
      }
    const m =
      /^oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*(?:\/\s*([\d.]+))?\s*\)$/.exec(
        lit
      )
    if (!m)
      throw new Error(
        `${def.id} ${ctxLabel}: --${token}: candidate is not an OKLCH literal after conversion: ${lit}`
      )
    const [L, C, H, A] = [
      +m[1]!,
      +m[2]!,
      +m[3]!,
      m[4] === undefined ? 1 : +m[4],
    ]
    for (let i = 1; i <= 1000; i++) {
      const dL = i * 0.001
      if (best && dL >= best.dL) break
      let found: string | null = null
      for (const dir of [-1, 1]) {
        const L2 = L + dir * dL
        if (L2 < 0 || L2 > 1) continue
        const C2 = maxSrgbChroma(L2, H, C)
        const css = `oklch(${num(L2)} ${num(C2)} ${C2 === 0 ? 0 : num(H, 3)}${A < 1 ? ` / ${A}` : ""})`
        const c = col(css)
        if (c && score(c, AA_DERIVED_MARGIN).ok) {
          found = css
          break
        }
      }
      if (found) {
        const s = score(col(found)!, AA_DERIVED_MARGIN)
        best = {
          css: found,
          dL,
          from: lit,
          worst: s.worst.label,
          ratio: +s.worst.ratio.toFixed(2),
        }
        break
      }
    }
  }
  if (!best) {
    const worst = candidates.map((cand) => {
      const w = score(col(stripComments(cand))!, 0).worst
      return `${stripComments(cand)}: worst ${w.label} ${w.ratio.toFixed(2)}:1`
    })
    throw new Error(
      `${def.id} ${ctxLabel}: --${token}: no lightness of any candidate reaches its pairs (${worst.join("; ")})`
    )
  }
  return {
    css: `${best.css} /* aa: ${best.from} ΔL ${best.dL.toFixed(3)} */`,
    d: {
      context: ctxLabel,
      token,
      from: best.from,
      to: best.css,
      deltaL: +best.dL.toFixed(3),
      worst: best.worst,
      ratio: best.ratio,
    },
  }
}

// ── compile ────────────────────────────────────────────────────────────────
const MODES = ["light", "dark"] as const
const entries = (b: Brand["light"]) => [
  ...Object.entries(b.props).map(([k, v]) => [k, v] as const),
  ...Object.entries(b.shell ?? {}).map(([k, v]) => [`wa-${k}`, v] as const),
]
const ctxFor = (def: ThemeDefinition, brand: Brand, mode: "light" | "dark") => {
  const c = def.contexts.find((x) => x.brandId === brand.id && x.theme === mode)
  if (!c) throw new Error(`${def.id}: no context for brand ${brand.id} ${mode}`)
  return c
}

/** Translucent colour tokens of a context (0 < alpha < 1), excluding shadows and the material variables base.css owns. */
export function translucentKeys(
  ctx: Record<string, string>,
  keep: string[] = []
): string[] {
  return Object.keys(ctx)
    .filter((k) => {
      if (
        keep.includes(k) ||
        !/^--(sf|wa)-/.test(k) ||
        /shadow|highlight/.test(k) ||
        (/^--sf-mat-/.test(k) && k !== "--sf-mat-border") ||
        k === "--sf-overlay"
      )
        return false
      return (stripComments(evalColorMix(ctx[k]!)).match(COLOUR_RE) ?? []).some(
        (x) => {
          const c = parseColour(x)
          return !!c && c.a > 0 && c.a < 1
        }
      )
    })
    .sort()
}

/** The opaque colour a translucent value presents over `back`, as the browser paints it (8-bit channels and alpha). */
function opaque(value: string, back: Rgba): string {
  return stripComments(evalColorMix(value)).replace(COLOUR_RE, (x) => {
    const c = parseColour(x)
    return c
      ? toOklch(
          rgbaCss(c.a < 1 ? paintOver(c, back) : c)
            .replace(/, 1\)$/, ")")
            .replace("rgba(", "rgb(")
        )
      : x
  })
}

function assemble(
  def: ThemeDefinition,
  resolvedAa: Map<string, string>
): string {
  const rel = path.relative(PKG, def.source).replace(/\\/g, "/")
  const out = [
    `/*\n * GENERATED — do not edit; source: ${rel}; regenerate with \`node theme-engine/build.ts\`\n * (pnpm --filter @solonomous/solonomous-supr-ui build:themes). \`node theme-engine/build.ts --strict --check\` fails when this file\n * is stale or a gate fails. ${def.header}\n */`,
  ]
  for (const brand of def.brands) {
    for (const mode of MODES) {
      const b = brand[mode]
      const lines: string[] = []
      if (b.colorScheme) lines.push(`  color-scheme: ${b.colorScheme};`)
      for (const [k, v] of entries(b)) {
        const css = isAa(v)
          ? (resolvedAa.get(`${brand.id}|${mode}|${k}`) ??
            stripComments(literal(v.aa[0]!, brand, mode)))
          : literal(v, brand, mode)
        lines.push(`  --${k}: ${css};`)
      }
      if (b.material) lines.push(...materialLines(b.material, brand, mode))
      out.push(`${b.selector} {\n${lines.join("\n")}\n}`)
    }
  }
  // Density steps: the spacing unit, and every literal px type / control-height token of the default block, scaled by the
  // step's factors (type by the text factor, control and field heights by the spacing factor; var() aliases follow).
  const base = def.brands[0]!.light.props
  for (const [step, f] of Object.entries(def.density ?? {})) {
    const lines = [`  --sf-density: ${f.spacing};`]
    for (const [k, v] of Object.entries(base)) {
      if (typeof v !== "string" || !/^\d+(?:\.\d+)?px$/.test(v)) continue
      const factor = /^sf-text-/.test(k)
        ? f.text
        : /^sf-(?:control-h|field-h)-/.test(k)
          ? f.spacing
          : null
      if (factor !== null)
        lines.push(`  --${k}: ${num(parseFloat(v) * factor, 2)}px;`)
    }
    out.push(`${def.scope ?? ''}[data-density='${step}'] {\n${lines.join("\n")}\n}`)
  }
  // Radius steps (the original customizer's presets): each literal radius role takes its scale step of the preset;
  // var() aliases (card, menu, dialog, button, nav where the theme aliases them) follow.
  if (def.radiusRoles) {
    for (const [preset, scale] of Object.entries(RADIUS_PRESETS)) {
      const lines = Object.entries(def.radiusRoles).map(
        ([role, step]) => `  --sf-${role}: ${scale[step]};`
      )
      out.push(`${def.scope ?? ''}[data-radius='${preset}'] {\n${lines.join("\n")}\n}`)
    }
  }
  if (def.extraCss) out.push(oklchIn(def.extraCss))
  return out.join("\n\n") + "\n"
}

const SKIN_KEYS: ReadonlySet<string> = new Set(
  SKIN_TOKENS.map((token) => `--${token}`)
)

/** The opaque-fallback blocks (material=flat, reduced transparency) for a compiled main stylesheet, or '' if none. */
function fallbackCss(def: ThemeDefinition, main: string): string {
  // Every translucent token: the colour composited over what it is painted on (the surface by default; page decoration
  // over the page background, def.fallbackOver), declared in every block so no brand/mode value leaks.
  const blocks = parseCss(main)
  const ctxs = new Map(
    def.contexts.map((c) => [
      c.label,
      resolveContext(blocks, { theme: c.theme, brand: c.brand }),
    ])
  )
  const keys = [
    ...new Set(
      [...ctxs.values()].flatMap((c) => translucentKeys(c, def.keepTranslucent))
    ),
  ]
    .filter((k) => !(k in (def.opaqueOverrides ?? {})))
    // a skin token names another token, which has its fallback here: a value of its own would reach the skins layered over
    // this one
    .filter((k) => !SKIN_KEYS.has(k))
    .sort()
  const flagged: string[] = []
  const media: string[] = []
  for (const brand of def.brands)
    for (const mode of MODES) {
      const ctx = ctxs.get(ctxFor(def, brand, mode).label)!
      const bg = col(ctx["--sf-bg"])!
      const surface = col(ctx["--sf-surface"])!
      const surfaceSolid = surface.a < 1 ? over(surface, bg) : surface
      const backOf = (k: string) => {
        const name = def.fallbackOver?.[k]
        if (!name) return surfaceSolid
        const b = col(ctx[name])
        if (!b)
          throw new Error(
            `${def.id} ${brand.id} ${mode}: fallbackOver ${k} → ${name} does not resolve to a colour`
          )
        return b.a < 1 ? over(b, bg) : b
      }
      const decls = keys
        .filter((k) => ctx[k] !== undefined)
        .map((k) => `  ${k}: ${opaque(ctx[k]!, backOf(k))} !important;`)
      for (const [k, v] of Object.entries(def.opaqueOverrides ?? {}))
        decls.push(`  ${k}: ${v} !important;`)
      if (!decls.length) continue
      const parts = brand[mode].selector.split(",").map((s) => s.trim())
      flagged.push(
        `${parts.flatMap((p) => [`${p}[data-material='flat']`, `${p}[data-reduce-transparency]`]).join(",\n")} {\n${decls.join("\n")}\n}`
      )
      media.push(
        `  ${brand[mode].selector.replace(/\n/g, "\n  ")} {\n${decls.map((d) => `  ${d}`).join("\n")}\n  }`
      )
    }
  if (!flagged.length) return ""
  return [
    '/* Opaque fallbacks (generated): every translucent colour token composited over what it is painted on, for\n   `data-material="flat"`, `[data-reduce-transparency]` and `prefers-reduced-transparency`. base.css nulls the --sf-mat-* recipe. */',
    ...flagged,
    `@media (prefers-reduced-transparency: reduce) {\n${media.join("\n\n")}\n}`,
  ].join("\n\n")
}

const full = (def: ThemeDefinition, resolvedAa: Map<string, string>) => {
  const main = assemble(def, resolvedAa)
  const fb = fallbackCss(def, main)
  return fb ? `${main}\n${fb}\n` : main
}

/** A context as normally resolved and under each kill switch (compiled CSS + base.css, as the browser cascades them). */
export function contextVariants(
  css: string,
  c: { theme: "light" | "dark"; brand?: string }
): { label: string; ctx: Record<string, string> }[] {
  const all = withBase(css)
  const blocks = parseCss(all)
  return [
    {
      label: "",
      ctx: resolveContext(blocks, { theme: c.theme, brand: c.brand }),
    },
    ...KILL_SWITCHES.map((k) => ({
      label: k.label,
      ctx: k.media
        ? resolveContext(parseCss(all, k.media), {
            theme: c.theme,
            brand: c.brand,
          })
        : resolveContext(blocks, {
            theme: c.theme,
            brand: c.brand,
            flags: k.flags,
          }),
    })),
  ]
}

export function compile(def: ThemeDefinition): {
  css: string
  derivations: Derivation[]
} {
  // Pass 1: AA tokens at their first candidate, to resolve every background a pair needs, with and without the kill
  // switches (the opaque fallbacks only depend on translucent fills, never on an AA text token).
  const resolvedAa = new Map<string, string>()
  const derivations: Derivation[] = []
  const pass1 = full(def, resolvedAa)
  for (const brand of def.brands)
    for (const mode of MODES) {
      const c = ctxFor(def, brand, mode)
      const variants = contextVariants(pass1, c)
      for (const [k, v] of entries(brand[mode])) {
        if (!isAa(v)) continue
        const { css, d } = solveAa(
          def,
          variants,
          c.label,
          k,
          v.aa.map((x) => literal(x, brand, mode))
        )
        resolvedAa.set(`${brand.id}|${mode}|${k}`, css)
        derivations.push(d)
      }
    }
  return { css: full(def, resolvedAa), derivations }
}

// ── validate ───────────────────────────────────────────────────────────────
export interface Issue {
  theme: string
  context?: string
  kind: string
  detail: string
}
export interface PairResult {
  theme: string
  context: string
  fg: string
  bg: string
  ratio: number
  min: number
  pass: boolean
  why: string
}
export interface ChartResult {
  theme: string
  context: string
  a: string
  b: string
  deltaE: number
  min: number
  pass: boolean
}

const FILTER_RE =
  /^(?:none|blur\(\d+(?:\.\d+)?px\)(?: saturate\(\d*\.?\d+%?\))?(?: brightness\(\d*\.?\d+%?\))?)$/
const isColourish = (v: string) =>
  /^(?:var\(--[\w-]+(?:,[^)]*)?\)|oklch\([^)]*\)|#[0-9a-f]{3,8}|rgba?\([^)]*\)|transparent)$/i.test(
    v
  )

function checkMaterialFields(def: ThemeDefinition, issues: Issue[]) {
  for (const brand of def.brands)
    for (const mode of MODES) {
      const m = brand[mode].material
      if (!m) continue
      const where = `${brand.id} ${mode}`
      const bad = (detail: string) =>
        issues.push({
          theme: def.id,
          context: where,
          kind: "material-syntax",
          detail,
        })
      if (
        m.opacity !== undefined &&
        !(typeof m.opacity === "number" && m.opacity >= 0 && m.opacity <= 1)
      )
        bad(`opacity ${String(m.opacity)} is not a number in [0, 1]`)
      const filters: [string, Filter | undefined][] = [
        ["surface", m.surface],
        ...(["chrome", "panel", "control", "scrim"] as const).map(
          (r) => [r, m.roles?.[r]] as [string, Filter | undefined]
        ),
      ]
      for (const [name, f] of filters) {
        if (!f) continue
        if (!(typeof f.blur === "number" && f.blur >= 0))
          bad(`${name}.blur ${String(f.blur)} is not a number ≥ 0`)
        if (
          f.saturation !== undefined &&
          !(typeof f.saturation === "number" && f.saturation > 0)
        )
          bad(`${name}.saturation ${String(f.saturation)} is not a number > 0`)
        if (
          f.brightness !== undefined &&
          !(typeof f.brightness === "number" && f.brightness > 0)
        )
          bad(`${name}.brightness ${String(f.brightness)} is not a number > 0`)
      }
    }
}

function checkMaterialCss(
  def: ThemeDefinition,
  label: string,
  ctx: Record<string, string>,
  issues: Issue[]
) {
  const bad = (k: string, why: string) =>
    issues.push({
      theme: def.id,
      context: label,
      kind: "material-syntax",
      detail: `${k}: ${ctx[k]} (${why})`,
    })
  const op = ctx["--sf-mat-opacity"]
  if (op !== undefined && !(/^\d*\.?\d+$/.test(op) && +op >= 0 && +op <= 1))
    bad("--sf-mat-opacity", "a number in [0, 1]")
  for (const k of [
    "--sf-mat-backdrop",
    "--sf-mat-backdrop-chrome",
    "--sf-mat-backdrop-panel",
    "--sf-mat-backdrop-control",
    "--sf-mat-backdrop-scrim",
  ])
    if (ctx[k] !== undefined && !FILTER_RE.test(ctx[k]!))
      bad(k, "`none` or blur(Npx) [saturate(S)] [brightness(B)]")
  const sheen = ctx["--sf-mat-sheen"]
  if (
    sheen !== undefined &&
    !/^(?:none|linear-gradient\(\d+deg, .+\))$/.test(stripComments(sheen))
  )
    bad("--sf-mat-sheen", "`none` or linear-gradient(<angle>deg, …)")
  const hl = ctx["--sf-mat-highlight"]
  if (
    hl !== undefined &&
    !/^(?:0 0 #0000|inset 0 \d+(?:\.\d+)?px 0 \S.*)$/.test(stripComments(hl))
  )
    bad("--sf-mat-highlight", "`0 0 #0000` or inset 0 Ypx 0 <colour>")
  const border = ctx["--sf-mat-border"]
  if (border !== undefined && !isColourish(stripComments(border)))
    bad("--sf-mat-border", "a colour")
}

export function validate(def: ThemeDefinition, css: string) {
  const issues: Issue[] = []
  const pairs: PairResult[] = []
  const charts: ChartResult[] = []
  // 1. Engine schema (aio2 TokenSchema) on every brand × mode token set.
  for (const brand of def.brands)
    for (const mode of MODES) {
      const r = validateTokens(brand.core[mode])
      if (!r.ok)
        issues.push({
          theme: def.id,
          context: `${brand.id} ${mode}`,
          kind: "schema",
          detail: explainIssues(r.error.issues),
        })
    }
  checkMaterialFields(def, issues)
  // 2. Every colour literal in the compiled CSS passes the engine's OKLCH grammar (no hex/rgb/hsl leak).
  const leaked = (
    css
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .match(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/gi) ?? []
  ).filter((x) => x !== "#0000")
  for (const l of leaked)
    issues.push({ theme: def.id, kind: "non-oklch", detail: l })
  for (const o of css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .match(/oklch\([^)]*\)/g) ?? [])
    if (!OklchSchema.safeParse(o.replace(/\s+/g, " ")).success)
      issues.push({ theme: def.id, kind: "oklch-grammar", detail: o })
  // 3. Density steps.
  const blocks = parseCss(css)
  for (const step of CONTRACT_DENSITY) {
    const v = resolveContext(blocks, {
      theme: "light",
      ...(def.scope ? { brand: def.contexts[0]?.brand } : {}),
      flags: { density: step },
    })["--sf-density"]
    if (v === undefined || !/^\d*\.?\d+$/.test(v))
      issues.push({
        theme: def.id,
        kind: "contract-missing",
        detail: `[data-density='${step}'] --sf-density`,
      })
  }
  // 3b. Radius steps: every preset sets every contract radius role to its scale step.
  if (!def.radiusRoles)
    issues.push({
      theme: def.id,
      kind: "contract-missing",
      detail: "[data-radius] steps (radiusRoles)",
    })
  else
    for (const preset of CONTRACT_RADIUS) {
      const ctx = resolveContext(blocks, {
        theme: "light",
        ...(def.scope ? { brand: def.contexts[0]?.brand } : {}),
        flags: { radius: preset },
      })
      for (const role of CONTRACT_RADIUS_ROLES) {
        const step = def.radiusRoles[role]
        const want = step ? RADIUS_PRESETS[preset][step] : undefined
        if (!want || ctx[`--sf-${role}`] !== want)
          issues.push({
            theme: def.id,
            kind: "contract-missing",
            detail: `[data-radius='${preset}'] --sf-${role} = ${ctx[`--sf-${role}`] ?? "unset"} (want ${want ?? "a radiusRoles entry"})`,
          })
      }
    }
  for (const c of def.contexts) {
    // The context as normally resolved, then under each kill switch (compiled CSS + base.css).
    const [normal, ...killed] = contextVariants(css, c)
    const ctx = normal!.ctx
    // 4. Contract completeness.
    for (const k of [...CONTRACT_COLOURS, ...CONTRACT_OTHER])
      if (ctx[`--sf-${k}`] === undefined)
        issues.push({
          theme: def.id,
          context: c.label,
          kind: "contract-missing",
          detail: `--sf-${k}`,
        })
    for (const k of def.requiredShell ?? [])
      if (ctx[`--wa-${k}`] === undefined)
        issues.push({
          theme: def.id,
          context: c.label,
          kind: "contract-missing",
          detail: `--wa-${k}`,
        })
    // 5. Material syntax on what the browser resolves.
    checkMaterialCss(def, c.label, ctx, issues)
    // 5b. Chart distinctness: adjacent series ΔE_OK ≥ CHART_DELTA_E_MIN (the Atlas studio's validator rule).
    const oklchOf = (k: string) => {
      const c0 = col(ctx[`--sf-${k}`])
      if (!c0) return null
      const m = /oklch\(([\d.]+) ([\d.]+) ([\d.]+)/.exec(
        toOklch(
          rgbaCss(paint({ ...c0, a: 1 }))
            .replace(/, 1\)$/, ")")
            .replace("rgba(", "rgb(")
        )
      )
      return m ? { L: +m[1]!, C: +m[2]!, H: +m[3]!, cssString: m[0] } : null
    }
    for (let i = 1; i < 6; i++) {
      const a = oklchOf(`chart-${i}`),
        b = oklchOf(`chart-${i + 1}`)
      if (!a || !b) continue // missing tokens are contract issues
      const d = deltaE_OK(a, b)
      charts.push({
        theme: def.id,
        context: c.label,
        a: `chart-${i}`,
        b: `chart-${i + 1}`,
        deltaE: +d.toFixed(3),
        min: CHART_DELTA_E_MIN,
        pass: d >= CHART_DELTA_E_MIN,
      })
      if (d < CHART_DELTA_E_MIN)
        issues.push({
          theme: def.id,
          context: c.label,
          kind: "chart-distinctness",
          detail: `--sf-chart-${i} / --sf-chart-${i + 1} ΔE_OK ${d.toFixed(3)} < ${CHART_DELTA_E_MIN} (adjacent series not distinguishable)`,
        })
    }
    // 6. Contrast, as painted (8-bit sRGB), in the context and in every kill-switch context.
    for (const v of [normal!, ...killed]) {
      const label = v.label ? `${c.label} · ${v.label}` : c.label
      for (const p of pairsOf(def)) {
        const f = col(v.ctx[`--${p.fg}`])
        if (!f) continue // missing tokens are contract issues
        for (const n of p.on) {
          const bgs = backgrounds(def, v.ctx, n)
          if (!bgs.length)
            issues.push({
              theme: def.id,
              context: label,
              kind: "contrast-unresolved",
              detail: `--${p.fg} on ${n}: background did not resolve`,
            })
          for (const b of bgs) {
            const ratio = paintedRatio(f, b.c)
            pairs.push({
              theme: def.id,
              context: label,
              fg: p.fg,
              bg: b.label,
              ratio: +ratio.toFixed(2),
              min: p.min,
              pass: ratio >= p.min,
              why: p.why,
            })
          }
        }
      }
    }
    // 7. Opaque fallbacks: every translucent token is opaque under each transparency kill switch.
    const translucent = translucentKeys(ctx, def.keepTranslucent)
    for (const k of killed) {
      const still = translucentKeys(k.ctx, def.keepTranslucent).filter((x) =>
        translucent.includes(x)
      )
      for (const x of still)
        issues.push({
          theme: def.id,
          context: c.label,
          kind: "opaque-fallback-missing",
          detail: `${x} stays translucent under ${k.label}`,
        })
    }
  }
  return { issues, pairs, charts }
}

// ── run ────────────────────────────────────────────────────────────────────
export interface Options {
  strict: boolean
  check: boolean
  out: string
  reports: string
  definitions: string[]
}
export interface PipelineResult {
  defs: ThemeDefinition[]
  failures: string[]
  stale: string[]
}

export async function loadDefinitions(
  paths: string[]
): Promise<ThemeDefinition[]> {
  const defs: ThemeDefinition[] = []
  for (const p of paths) {
    const mod = (await import(pathToFileURL(path.resolve(p)).href)) as {
      default?: ThemeDefinition
    }
    if (!mod.default)
      throw new Error(
        `${p}: a theme definition module must \`export default\` its ThemeDefinition`
      )
    defs.push(mod.default)
  }
  return defs
}

const firstDiff = (a: string, b: string) => {
  const x = a.split("\n"),
    y = b.split("\n")
  const i = x.findIndex((l, n) => l !== y[n])
  const n = i < 0 ? x.length : i
  return `line ${n + 1}: committed «${(x[n] ?? "<eof>").trim()}» vs fresh «${(y[n] ?? "<eof>").trim()}»`
}

export async function runPipeline(o: Options): Promise<PipelineResult> {
  const failures: string[] = []
  const stale: string[] = []
  let defs: ThemeDefinition[] = []
  const report: {
    mode: string
    themes: Record<string, unknown>
    freshness: string[]
    errors: string[]
  } = {
    mode: o.strict ? "strict" : "diagnostic",
    themes: {},
    freshness: [],
    errors: [],
  }
  try {
    defs = await loadDefinitions(o.definitions)
  } catch (e) {
    report.errors.push(String((e as Error).stack ?? e))
    console.log(`DEFINITIONS ERROR ${(e as Error).message}`)
    failures.push(`definitions: ${(e as Error).message}`)
  }
  if (!o.check) fs.mkdirSync(o.out, { recursive: true })
  for (const def of defs) {
    let compiled: { css: string; derivations: Derivation[] }
    try {
      compiled = compile(def)
    } catch (e) {
      report.errors.push(`${def.id}: ${(e as Error).message}`)
      failures.push(`${def.id} compile: ${(e as Error).message}`)
      console.log(`${def.id}: COMPILE ERROR ${(e as Error).message}`)
      continue
    }
    const { css, derivations } = compiled
    const file = path.join(o.out, def.output)
    if (o.check) {
      const committed = fs.existsSync(file)
        ? fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n")
        : null
      if (committed !== css) {
        const why = committed === null ? "missing" : firstDiff(committed, css)
        stale.push(`${def.output}: ${why}`)
        report.freshness.push(`${def.output}: STALE (${why})`)
      } else report.freshness.push(`${def.output}: fresh`)
    } else fs.writeFileSync(file, css)
    const { issues, pairs, charts } = validate(def, css)
    const fails = pairs.filter((p) => !p.pass)
    report.themes[def.id] = {
      output: path.relative(PKG, file).replace(/\\/g, "/"),
      bytes: css.length,
      derivations,
      issues,
      charts: {
        method: `adjacent series ΔE_OK ≥ ${CHART_DELTA_E_MIN} (aio2 atlas-ui-1 validators/chart-distinctness.ts)`,
        all: charts,
      },
      contrast: {
        method: `WCAG 2.2 ratio on painted colours (8-bit sRGB after compositing); AA-derived values clear the minimum by ${AA_DERIVED_MARGIN}; every context is also checked under ${KILL_SWITCHES.map((k) => k.label).join(", ")} (compiled CSS + base.css)`,
        checked: pairs.length,
        killSwitchChecked: pairs.filter((p) => p.context.includes(" · "))
          .length,
        failed: fails.length,
        failures: fails,
        all: pairs,
      },
    }
    for (const i of issues)
      failures.push(
        `${def.id} ${i.kind} ${i.context ?? ""} ${i.detail.split("\n")[0]}`
      )
    for (const f of fails)
      failures.push(
        `${def.id} contrast ${f.context}: --${f.fg} on ${f.bg} = ${f.ratio}:1 (< ${f.min})`
      )
    console.log(
      `${def.id}: ${css.length} B → ${o.check ? "(check, not written) " : ""}${path.relative(PKG, file).replace(/\\/g, "/")}; issues ${issues.length}; contrast ${pairs.length - fails.length}/${pairs.length} pass; AA-derived tokens ${derivations.filter((d) => d.deltaL > 0).length}`
    )
    for (const i of issues)
      console.log(
        `  ISSUE ${i.kind} ${i.context ?? ""} ${i.detail.split("\n")[0]}`
      )
    for (const f of fails)
      console.log(
        `  CONTRAST FAIL ${f.context}: --${f.fg} on ${f.bg} = ${f.ratio}:1 (< ${f.min})`
      )
  }
  for (const s of stale) console.log(`  STALE ${s}`)
  fs.mkdirSync(o.reports, { recursive: true })
  // One line per flat record (contrast pair, derivation, issue) keeps the report readable and diffable.
  const json = JSON.stringify(report, null, 1).replace(
    /\{\n\s*"(?:theme|context)": [^{}[\]]*?\n\s*\}/g,
    (m) => m.replace(/\n\s*/g, " ")
  )
  fs.writeFileSync(path.join(o.reports, "validation-report.json"), json + "\n")
  return { defs, failures, stale }
}

export function cliOptions(argv: string[]) {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      strict: { type: "boolean", default: false },
      check: { type: "boolean", default: false },
      definitions: { type: "string", multiple: true },
      out: { type: "string" },
      reports: { type: "string" },
      fixtures: { type: "string" },
      approved: { type: "string" },
      ref: { type: "string" },
      "no-equivalence": { type: "boolean", default: false },
    },
  })
  return {
    strict: values.strict!,
    check: values.check!,
    noEquivalence: values["no-equivalence"]!,
    definitions:
      values.definitions
        ?.flatMap((d) => d.split(","))
        .map((d) => path.resolve(d)) ?? DEFAULTS.definitions,
    out: values.out ? path.resolve(values.out) : DEFAULTS.out,
    reports: values.reports ? path.resolve(values.reports) : DEFAULTS.reports,
    fixtures: values.fixtures
      ? path.resolve(values.fixtures)
      : DEFAULTS.fixtures,
    approved: values.approved
      ? path.resolve(values.approved)
      : DEFAULTS.approved,
    ref: values.ref ?? positionals[0],
  }
}

export function verdict(
  label: string,
  strict: boolean,
  failures: string[],
  stale: string[]
): number {
  const gate = failures.length + stale.length
  if (!gate) {
    console.log(`${label}: PASS (${strict ? "strict" : "diagnostic"})`)
    return 0
  }
  if (stale.length)
    console.log(
      `${label}: ${stale.length} stale compiled file(s) — run \`node theme-engine/build.ts\` and commit the output`
    )
  if (failures.length)
    console.log(
      `${label}: ${failures.length} gate failure(s)${strict ? "" : " (diagnostic mode: reported, exit 0; --strict fails)"}`
    )
  return stale.length || (strict && failures.length) ? 1 : 0
}

if (import.meta.main) {
  const o = cliOptions(process.argv.slice(2))
  const r = await runPipeline(o)
  process.exitCode = verdict("theme pipeline", o.strict, r.failures, r.stale)
}
