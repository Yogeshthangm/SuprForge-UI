/** `pnpm dev`: the app, and the skins built again each time one is saved. */
import { spawn, spawnSync } from "node:child_process"
import { existsSync, watch } from "node:fs"

// the kit lies in this repository, or two folders up when the app is part of the mono repo
const KIT = ["packages/solonomous-supr-ui", "../../packages/solonomous-supr-ui"].find((dir) => existsSync(dir))
const build = () =>
  spawnSync(process.execPath, ["theme-engine/build.ts", "--no-equivalence"], {
    cwd: KIT,
    stdio: "inherit",
  })

build()
let timer
watch(`${KIT}/theme-engine/definitions`, () => {
  clearTimeout(timer)
  timer = setTimeout(build, 150)
})
const next = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "dev", "-p", process.env.PORT ?? "3000"],
  { stdio: "inherit" }
)
next.on("exit", (code) => process.exit(code ?? 0))
