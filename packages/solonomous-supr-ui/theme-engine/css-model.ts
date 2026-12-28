/**
 * CSS model used by validation AND the equivalence check, so both see what a browser sees:
 * parse custom-property blocks, apply the cascade for a context ({theme, brand, flags}), resolve var(), parse colours.
 * Only the selector shapes the themes use are supported: `:root`, `html`, `[data-…=…]` and valueless `[data-…]`.
 * `!important` declarations win over normal ones (then specificity, then order), as in a browser.
 */
import { oklchToLinearSrgb } from "./inputs/aio2-ui-tokens-core/src/oklch.ts"

export interface Block {
  selectors: { attrs: Record<string, string>; specificity: number }[]
  decls: Record<string, string>
  important: Record<string, string>
  order: number
}
export interface Context {
  theme: "light" | "dark"
  brand?: string
  /** Other `data-*` attributes set on <html> (e.g. `{ material: 'flat' }`, `{ 'reduce-transparency': '' }`). */
  flags?: Record<string, string>
}

const MEDIA = /@media([^{]*)\{((?:[^{}]*\{[^{}]*\})*[^{}]*)\}/g

/**
 * @param keepMedia media blocks whose query matches are unwrapped (their rules apply); all other @media blocks are
 *   conditional and dropped (not part of a {theme, brand} context).
 */
export function parseCss(css: string, keepMedia?: RegExp): Block[] {
  const text = css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(MEDIA, (_all, query: string, inner: string) =>
      keepMedia && keepMedia.test(query) ? inner : ""
    )
  const blocks: Block[] = []
  const re = /([^{}]+)\{([^{}]*)\}/g
  let m: RegExpExecArray | null
  let order = 0
  while ((m = re.exec(text))) {
    const selectors = m[1]!
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .map((s) => {
        const attrs: Record<string, string> = {}
        let spec = 0
        for (const a of s.matchAll(
          /\[data-([\w-]+)(?:=['"]?([\w-]+)['"]?)?\]/g
        )) {
          attrs[a[1]!] = a[2] ?? ""
          spec += 10
        }
        if (s.includes(":root")) spec += 10
        if (/^html\b/.test(s)) spec += 1
        if (
          !/^(:root|html|\[)/.test(s) ||
          /\s/.test(s.replace(/\[[^\]]*\]/g, ""))
        )
          attrs.__element = s // body, descendants: not a theme block
        return { attrs, specificity: spec }
      })
    const decls: Record<string, string> = {}
    const important: Record<string, string> = {}
    for (const d of m[2]!.split(";")) {
      const i = d.indexOf(":")
      if (i < 0) continue
      const k = d.slice(0, i).trim()
      if (!(k.startsWith("--") || k === "color-scheme")) continue
      let v = d
        .slice(i + 1)
        .trim()
        .replace(/\s+/g, " ")
      const imp = /\s*!important$/i.test(v)
      if (imp) v = v.replace(/\s*!important$/i, "")
      ;(imp ? important : decls)[k] = v
    }
    blocks.push({ selectors, decls, important, order: order++ })
  }
  return blocks
}

/** Custom properties effective on <html> for a context, after the cascade and var() resolution. */
export function resolveContext(
  blocks: Block[],
  ctx: Context
): Record<string, string> {
  const hits: {
    spec: number
    order: number
    decls: Record<string, string>
    important: Record<string, string>
  }[] = []
  for (const b of blocks) {
    let best = -1
    for (const s of b.selectors) {
      if (s.attrs.__element) continue
      const ok = Object.entries(s.attrs).every(([k, v]) =>
        k === "theme"
          ? v === ctx.theme
          : k === "brand"
            ? v === ctx.brand
            : ctx.flags?.[k] === v
      )
      if (ok) best = Math.max(best, s.specificity)
    }
    if (best >= 0)
      hits.push({
        spec: best,
        order: b.order,
        decls: b.decls,
        important: b.important,
      })
  }
  hits.sort((a, b) => a.spec - b.spec || a.order - b.order)
  const raw: Record<string, string> = {}
  for (const h of hits) Object.assign(raw, h.decls)
  for (const h of hits) Object.assign(raw, h.important)
  const out: Record<string, string> = {}
  const resolve = (v: string, depth = 0): string =>
    depth > 20
      ? v
      : v.replace(
          /var\((--[\w-]+)(?:\s*,\s*([^()]*(?:\([^()]*\))*[^()]*))?\)/g,
          (all, name: string, fb?: string) => {
            if (raw[name] !== undefined) return resolve(raw[name]!, depth + 1)
            return fb !== undefined ? `var(${name}, ${fb.trim()})` : all
          }
        )
  for (const [k, v] of Object.entries(raw)) out[k] = resolve(v)
  return out
}

// ── colours ────────────────────────────────────────────────────────────────
export interface Rgba {
  r: number
  g: number
  b: number
  a: number
} // gamma sRGB 0..1
const gamma = (v: number) =>
  Math.min(
    1,
    Math.max(
      0,
      v <= 0.0031308 ? 12.92 * v : 1.055 * Math.max(v, 0) ** (1 / 2.4) - 0.055
    )
  )
const NAMED: Record<string, Rgba> = {
  transparent: { r: 0, g: 0, b: 0, a: 0 },
  white: { r: 1, g: 1, b: 1, a: 1 },
  black: { r: 0, g: 0, b: 0, a: 1 },
}
export const COLOUR_RE =
  /#[0-9a-f]{3,8}\b|rgba?\([^)]*\)|oklch\([^)]*\)|\btransparent\b|\bwhite\b|\bblack\b/gi

export function parseColour(s: string): Rgba | null {
  const v = s.trim().toLowerCase()
  if (NAMED[v]) return NAMED[v]!
  let m = /^#([0-9a-f]{3,8})$/.exec(v)
  if (m) {
    let h = m[1]!
    if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join("")
    const n = (i: number) => parseInt(h.slice(i, i + 2), 16) / 255
    return { r: n(0), g: n(2), b: n(4), a: h.length === 8 ? n(6) : 1 }
  }
  m =
    /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)\s*(?:[,/]\s*([\d.]+)(%?))?\s*\)$/.exec(
      v
    )
  if (m)
    return {
      r: +m[1]! / 255,
      g: +m[2]! / 255,
      b: +m[3]! / 255,
      a: m[4] === undefined ? 1 : m[5] ? +m[4] / 100 : +m[4],
    }
  m =
    /^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)\s*(?:\/\s*([\d.]+)(%?))?\s*\)$/.exec(
      v
    )
  if (m) {
    const L = m[2] ? +m[1]! / 100 : +m[1]!
    const { r, g, b } = oklchToLinearSrgb(L, +m[3]!, +m[4]!)
    return {
      r: gamma(r),
      g: gamma(g),
      b: gamma(b),
      a: m[5] === undefined ? 1 : m[6] ? +m[5] / 100 : +m[5],
    }
  }
  return null
}

/** `color-mix(in srgb|oklab, C p%, transparent)` → C with alpha × p (the only color-mix form the themes use). */
export function evalColorMix(value: string): string {
  return value.replace(
    /color-mix\(in (?:srgb|oklab),\s*((?:#[0-9a-f]+|\w+\([^)]*\)))\s+([\d.]+)%,\s*transparent\)/gi,
    (_all, c: string, p: string) => {
      const col = parseColour(c)
      if (!col) return _all
      return rgbaCss({ ...col, a: col.a * (+p / 100) })
    }
  )
}
export const rgbaCss = (c: Rgba) =>
  `rgba(${Math.round(c.r * 255)}, ${Math.round(c.g * 255)}, ${Math.round(c.b * 255)}, ${+c.a.toFixed(4)})`

/** Composite `top` over an opaque backdrop in gamma sRGB (how browsers blend). */
export const over = (top: Rgba, back: Rgba): Rgba => ({
  r: top.r * top.a + back.r * (1 - top.a),
  g: top.g * top.a + back.g * (1 - top.a),
  b: top.b * top.a + back.b * (1 - top.a),
  a: 1,
})

/** CSS `saturate(s)` (Filter Effects feColorMatrix) applied in gamma sRGB — an approximation for flat backdrops. */
export function saturate(c: Rgba, s: number): Rgba {
  const m = [
    0.213 + 0.787 * s,
    0.715 - 0.715 * s,
    0.072 - 0.072 * s,
    0.213 - 0.213 * s,
    0.715 + 0.285 * s,
    0.072 - 0.072 * s,
    0.213 - 0.213 * s,
    0.715 - 0.715 * s,
    0.072 + 0.928 * s,
  ]
  const cl = (x: number) => Math.min(1, Math.max(0, x))
  return {
    r: cl(m[0]! * c.r + m[1]! * c.g + m[2]! * c.b),
    g: cl(m[3]! * c.r + m[4]! * c.g + m[5]! * c.b),
    b: cl(m[6]! * c.r + m[7]! * c.g + m[8]! * c.b),
    a: c.a,
  }
}

const lin = (v: number) =>
  v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
export const luminance = (c: Rgba) =>
  0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b)
export const wcag = (a: Rgba, b: Rgba) => {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p)
  return (x! + 0.05) / (y! + 0.05)
}

function lab(c: Rgba): [number, number, number] {
  const [r, g, b] = [lin(c.r), lin(c.g), lin(c.b)]
  const X = (0.4124564 * r + 0.3575761 * g + 0.1804375 * b) / 0.95047
  const Y = 0.2126729 * r + 0.7151522 * g + 0.072175 * b
  const Z = (0.0193339 * r + 0.119192 * g + 0.9503041 * b) / 1.08883
  const f = (t: number) =>
    t > 216 / 24389 ? Math.cbrt(t) : ((24389 / 27) * t + 16) / 116
  return [116 * f(Y) - 16, 500 * (f(X) - f(Y)), 200 * (f(Y) - f(Z))]
}
/** CIEDE2000 colour difference. */
export function deltaE2000(c1: Rgba, c2: Rgba): number {
  const [L1, a1, b1] = lab(c1)
  const [L2, a2, b2] = lab(c2)
  const rad = Math.PI / 180
  const C1 = Math.hypot(a1, b1),
    C2 = Math.hypot(a2, b2),
    Cm = (C1 + C2) / 2
  const G = 0.5 * (1 - Math.sqrt(Cm ** 7 / (Cm ** 7 + 25 ** 7)))
  const a1p = (1 + G) * a1,
    a2p = (1 + G) * a2
  const C1p = Math.hypot(a1p, b1),
    C2p = Math.hypot(a2p, b2)
  const h = (b: number, a: number) => {
    const x = Math.atan2(b, a) / rad
    return x < 0 ? x + 360 : x
  }
  const h1p = h(b1, a1p),
    h2p = h(b2, a2p)
  const dLp = L2 - L1,
    dCp = C2p - C1p
  let dhp = C1p * C2p === 0 ? 0 : h2p - h1p
  if (dhp > 180) dhp -= 360
  else if (dhp < -180) dhp += 360
  const dHp = 2 * Math.sqrt(C1p * C2p) * Math.sin((dhp / 2) * rad)
  const Lpm = (L1 + L2) / 2,
    Cpm = (C1p + C2p) / 2
  let hpm = h1p + h2p
  if (C1p * C2p !== 0)
    hpm =
      Math.abs(h1p - h2p) > 180
        ? (h1p + h2p + (h1p + h2p < 360 ? 360 : -360)) / 2
        : (h1p + h2p) / 2
  const T =
    1 -
    0.17 * Math.cos((hpm - 30) * rad) +
    0.24 * Math.cos(2 * hpm * rad) +
    0.32 * Math.cos((3 * hpm + 6) * rad) -
    0.2 * Math.cos((4 * hpm - 63) * rad)
  const dTheta = 30 * Math.exp(-(((hpm - 275) / 25) ** 2))
  const Rc = 2 * Math.sqrt(Cpm ** 7 / (Cpm ** 7 + 25 ** 7))
  const Sl = 1 + (0.015 * (Lpm - 50) ** 2) / Math.sqrt(20 + (Lpm - 50) ** 2),
    Sc = 1 + 0.045 * Cpm,
    Sh = 1 + 0.015 * Cpm * T
  const Rt = -Math.sin(2 * dTheta * rad) * Rc
  return Math.sqrt(
    (dLp / Sl) ** 2 +
      (dCp / Sc) ** 2 +
      (dHp / Sh) ** 2 +
      Rt * (dCp / Sc) * (dHp / Sh)
  )
}
