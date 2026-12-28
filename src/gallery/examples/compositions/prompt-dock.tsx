"use client"
import { Button, Input, PromptDock } from "@solonomous/solonomous-supr-ui"

import { Frame } from "../../demo"

function Demo({ height }: { height: string }) {
  return (
    <Frame height={height}>
      <PromptDock className="absolute inset-x-0 bottom-0">
        <div className="mx-auto flex max-w-xl items-center gap-2 p-3">
          <Input
            aria-label="Ask anything"
            placeholder="Ask about leave, people or attendance"
            fieldClassName="flex-1"
          />
          <Button size="sm">Send</Button>
        </div>
      </PromptDock>
    </Frame>
  )
}

export function Preview() {
  return <Demo height="h-28" />
}

export function Variants() {
  return <Demo height="h-64" />
}
