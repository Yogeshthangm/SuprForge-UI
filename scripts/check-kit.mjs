/**
 * The shared parts must stay as they came: a skin goes back into SuprForge alone, and there it meets the original
 * components. This compares each kit file with its fingerprint in kit.lock.json (made when this app was made).
 */
import { createHash } from "node:crypto"
import { existsSync, readFileSync } from "node:fs"

const lock = JSON.parse(readFileSync("kit.lock.json", "utf8"))
const changed = Object.entries(lock).filter(([file, hash]) => {
  if (!existsSync(file)) return true
  const text = readFileSync(file, "utf8").replace(/\r\n/g, "\n")
  return createHash("sha256").update(text).digest("hex") !== hash
})
for (const [file] of changed) console.error(`changed: ${file}`)
if (changed.length) {
  console.error(
    "\nThe shared kit is not changed for a skin. Put these files back, and set the look in theme-engine/definitions." +
      "\nIf a component really misses a token, write it in HANDBACK.md and we add it to the kit."
  )
  process.exit(1)
}
console.log(`kit: ${Object.keys(lock).length} files, all as they came`)
