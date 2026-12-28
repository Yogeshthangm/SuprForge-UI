/**
 * `node theme-engine/equivalence.ts [--strict] [--ref <git-ref>] [--definitions …] [--out dir] [--fixtures dir]
 * [--approved file] [--reports dir]`: compare every --sf-* / --wa-* custom property of the compiled themes with the
 * hand-ported fixtures (theme-engine/fixtures/hand-ported/*.css, immutable), per context, after the cascade and var()
 * resolution. Colours: CIEDE2000 ≤ 1 and |Δalpha| ≤ 0.01 after normalising hex/rgba/oklch/color-mix; everything else
 * (lengths, numbers, font stacks, filter lists) must match exactly after whitespace/quote/number normalisation
 * (`saturate(180%)` ≡ `saturate(1.8)`).
 *
 * EVERY difference is listed in reports/equivalence-report.md (+ .json). A difference is approved only by
 * approved-differences.json: a new contract-v2 token (absent from the hand port), or a documented intentional change
 * with its reason. The report is always written; `--strict` exits 1 on any unapproved difference.
 */
import { execFileSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"

import {
  COLOUR_RE,
  deltaE2000,
  evalColorMix,
  parseColour,
  parseCss,
  resolveContext,
} from "./css-model.ts"
import type { ThemeDefinition } from "./material.ts"

export interface Approved {
  newTokens: { reason: string; properties: string[] }
  changes: {
    theme: string
    contexts: string[] | "*"
    properties: string[]
    reason: string
  }[]
}
export interface Difference {
  theme: string
  context: string
  property: string
  kind: "new in compiled" | "missing in compiled" | "value"
  detail: string
  approved: string | null
}

const norm = (s: string) =>
  evalColorMix(s.replace(/\/\*.*?\*\//g, ""))
    .replace(
      /saturate\(([\d.]+)%\)/g,
      (_a, n: string) => `saturate(${+n / 100})`
    )
    .replace(/["']/g, "'")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase()

function same(a: string, b: string): { ok: boolean; why: string } {
  const na = norm(a),
    nb = norm(b)
  const ca = na.match(COLOUR_RE) ?? [],
    cb = nb.match(COLOUR_RE) ?? []
  // Numbers are compared by value only outside colours (colours are compared by ΔE below).
  const skel = (s: string) =>
    s.replace(COLOUR_RE, "C").replace(/-?\d*\.?\d+/g, (n) => String(Number(n)))
  if (skel(na) !== skel(nb) || ca.length !== cb.length)
    return { ok: na === nb, why: na === nb ? "" : `${na}  →  ${nb}` }
  let worst = 0
  for (let i = 0; i < ca.length; i++) {
    const x = parseColour(ca[i]!),
      y = parseColour(cb[i]!)
    if (!x || !y)
      return { ok: false, why: `unparsed colour ${ca[i]} / ${cb[i]}` }
    if (Math.abs(x.a - y.a) > 0.01)
      return {
        ok: false,
        why: `alpha ${x.a.toFixed(3)} → ${y.a.toFixed(3)} (${na}  →  ${nb})`,
      }
    worst = Math.max(worst, x.a === 0 && y.a === 0 ? 0 : deltaE2000(x, y))
  }
  return {
    ok: worst <= 1,
    why: worst > 1 ? `ΔE2000 ${worst.toFixed(2)} (${na}  →  ${nb})` : "",
  }
}

export function compare(
  defs: ThemeDefinition[],
  o: { out: string; fixtures: string; approved: Approved; ref?: string }
) {
  const pkg = path.resolve(import.meta.dirname, "..")
  const readFixture = (file: string) =>
    o.ref
      ? execFileSync(
          "git",
          [
            "show",
            `${o.ref}:./${path.relative(pkg, path.join(o.fixtures, file)).replace(/\\/g, "/")}`,
          ],
          { cwd: pkg, encoding: "utf8" }
        )
      : fs.readFileSync(path.join(o.fixtures, file), "utf8")
  const approve = (d: Omit<Difference, "approved">): string | null => {
    if (
      d.kind === "new in compiled" &&
      o.approved.newTokens.properties.includes(d.property)
    )
      return `new contract-v2 token: ${o.approved.newTokens.reason}`
    const c = o.approved.changes.find(
      (x) =>
        x.theme === d.theme &&
        (x.contexts === "*" || x.contexts.includes(d.context)) &&
        x.properties.includes(d.property)
    )
    return c ? c.reason : null
  }
  let total = 0
  const diffs: Difference[] = []
  const used = new Set<string>()
  for (const def of defs) {
    const fixture = path.join(o.fixtures, def.output)
    if (!o.ref && !fs.existsSync(fixture)) continue // a theme without a hand-ported ancestor has nothing to compare
    const hand = parseCss(readFixture(def.output))
    const comp = parseCss(fs.readFileSync(path.join(o.out, def.output), "utf8"))
    for (const c of def.contexts) {
      const h = resolveContext(hand, { theme: c.theme, brand: c.brand }),
        k = resolveContext(comp, { theme: c.theme, brand: c.brand })
      const keys = [
        ...new Set(
          [...Object.keys(h), ...Object.keys(k)].filter((x) =>
            /^--(sf|wa)-/.test(x)
          )
        ),
      ].sort()
      for (const key of keys) {
        total++
        let d: Omit<Difference, "approved"> | null = null
        if (h[key] === undefined)
          d = {
            theme: def.id,
            context: c.label,
            property: key,
            kind: "new in compiled",
            detail: k[key]!.replace(/\s*\/\*.*?\*\//g, ""),
          }
        else if (k[key] === undefined)
          d = {
            theme: def.id,
            context: c.label,
            property: key,
            kind: "missing in compiled",
            detail: h[key]!,
          }
        else {
          const r = same(h[key]!, k[key]!)
          if (!r.ok)
            d = {
              theme: def.id,
              context: c.label,
              property: key,
              kind: "value",
              detail: r.why,
            }
        }
        if (!d) continue
        const a = approve(d)
        if (a) used.add(`${d.theme}|${d.property}`)
        diffs.push({ ...d, approved: a })
      }
    }
  }
  const unusedApprovals = o.approved.changes.flatMap((c) =>
    c.properties
      .filter((p) => !used.has(`${c.theme}|${p}`))
      .map((p) => `${c.theme} ${p}`)
  )
  return { total, diffs, unusedApprovals }
}

export function writeEquivalenceReport(
  reports: string,
  r: ReturnType<typeof compare>,
  label: string
) {
  fs.mkdirSync(reports, { recursive: true })
  const unapproved = r.diffs.filter((d) => !d.approved)
  const md = [
    "# Theme equivalence: compiled vs hand-ported fixtures (generated by theme-engine/equivalence.ts — do not edit)",
    "",
    `Compared: ${label}. ${r.total} properties across all contexts; ${r.total - r.diffs.length} equivalent; ${r.diffs.length} differences, ${r.diffs.length - unapproved.length} approved (theme-engine/approved-differences.json), **${unapproved.length} unapproved**.`,
    "",
    ...(r.unusedApprovals.length
      ? [
          `Approvals that matched nothing (stale entries): ${r.unusedApprovals.join(", ")}`,
          "",
        ]
      : []),
    "| Theme | Context | Property | Kind | Difference (hand-ported → compiled) | Approval |",
    "| --- | --- | --- | --- | --- | --- |",
    ...r.diffs.map(
      (d) =>
        `| ${d.theme} | ${d.context} | \`${d.property}\` | ${d.kind} | ${d.detail.replace(/\|/g, "/")} | ${d.approved ? d.approved.replace(/\|/g, "/") : "**UNAPPROVED**"} |`
    ),
    "",
  ].join("\n")
  fs.writeFileSync(path.join(reports, "equivalence-report.md"), md)
  fs.writeFileSync(
    path.join(reports, "equivalence-report.json"),
    JSON.stringify(
      {
        total: r.total,
        differences: r.diffs,
        unusedApprovals: r.unusedApprovals,
      },
      null,
      1
    ) + "\n"
  )
  return unapproved
}

export function readApproved(file: string): Approved {
  return JSON.parse(fs.readFileSync(file, "utf8")) as Approved
}

/** Run the gate: always writes the report; returns the failure lines (unapproved differences). */
export function runEquivalence(
  defs: ThemeDefinition[],
  o: {
    out: string
    fixtures: string
    approved: string
    reports: string
    ref?: string
  }
): string[] {
  const r = compare(defs, {
    out: o.out,
    fixtures: o.fixtures,
    approved: readApproved(o.approved),
    ref: o.ref,
  })
  const unapproved = writeEquivalenceReport(
    o.reports,
    r,
    `fixtures ${o.ref ?? "working tree"} vs ${path.basename(o.out)}`
  )
  console.log(
    `Equivalence (hand-ported fixtures ${o.ref ?? "working tree"} vs compiled): ${r.total - r.diffs.length}/${r.total} equivalent, ${r.diffs.length} differences (${r.diffs.length - unapproved.length} approved, ${unapproved.length} unapproved)`
  )
  for (const d of unapproved)
    console.log(
      `  UNAPPROVED ${d.theme} ${d.context} ${d.property} (${d.kind}): ${d.detail}`
    )
  if (r.unusedApprovals.length)
    console.log(
      `  note: approvals that matched nothing: ${r.unusedApprovals.join(", ")}`
    )
  return unapproved.map(
    (d) => `equivalence ${d.theme} ${d.context} ${d.property} (${d.kind})`
  )
}

if (import.meta.main) {
  // Definitions carry the contexts; pipeline.ts loads them (imported only for this command line).
  const { cliOptions, loadDefinitions, verdict } = await import("./pipeline.ts")
  const o = cliOptions(process.argv.slice(2))
  const failures = runEquivalence(await loadDefinitions(o.definitions), o)
  process.exitCode = verdict("theme equivalence", o.strict, failures, [])
}
