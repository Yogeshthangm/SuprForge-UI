/**
 * The theme build and certification gate (build-time only; no app imports anything from theme-engine/).
 *
 *   node theme-engine/build.ts                    author mode: compile src/styles/themes/compiled/*.css from
 *                                                 theme-engine/definitions/*.ts, validate, check equivalence, write the
 *                                                 reports; failures are printed, exit 0 (diagnostic)
 *   node theme-engine/build.ts --strict           same, exit 1 on any schema, contract, contrast, material-syntax,
 *                                                 opaque-fallback, density or unapproved equivalence failure
 *   node theme-engine/build.ts --strict --check   certification / app build path (the library's `build` script, so
 *                                                 `pnpm --filter "<app>..." run build` and the root `pnpm build` run it first): compile in
 *                                                 memory, write NO CSS, fail when a committed compiled file is stale
 *
 * Options: --definitions a.ts,b.ts  --out <dir>  --reports <dir>  --fixtures <dir>  --approved <file>  --ref <git-ref>
 * --no-equivalence. Reports (always written, deterministic): <reports>/validation-report.json,
 * equivalence-report.md, equivalence-report.json (default theme-engine/reports/).
 */
import { runEquivalence } from "./equivalence.ts"
import { cliOptions, runPipeline, verdict } from "./pipeline.ts"

const o = cliOptions(process.argv.slice(2))
const r = await runPipeline(o)
const failures = [...r.failures]
if (!o.noEquivalence && r.defs.length) {
  try {
    // In --check mode the committed compiled files are compared; they are byte-identical to the fresh output unless stale.
    failures.push(...runEquivalence(r.defs, o))
  } catch (e) {
    failures.push(`equivalence: ${(e as Error).message}`)
    console.log(`EQUIVALENCE ERROR ${(e as Error).message}`)
  }
}
process.exitCode = verdict("theme build", o.strict, failures, r.stale)
