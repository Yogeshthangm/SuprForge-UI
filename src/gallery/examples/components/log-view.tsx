"use client"
import { LogView } from "@solonomous/solonomous-supr-ui"

export function Preview() {
  return (
    <LogView
      label="Build log"
      text={"Installing packages\nBuilding\nDone in 42 s"}
    />
  )
}
