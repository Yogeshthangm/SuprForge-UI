"use client"
import { Button, FormSheet, Input } from "@solonomous/solonomous-supr-ui"
import { useState } from "react"

import { Row } from "../../demo"

export function Preview() {
  const [open, setOpen] = useState<"default" | "wide" | null>(null)
  return (
    <Row label="Opens from the right">
      <Button onClick={() => setOpen("default")}>New project</Button>
      <Button variant="outline" onClick={() => setOpen("wide")}>
        Wide
      </Button>
      <FormSheet
        open={open !== null}
        size={open ?? "default"}
        onRequestClose={() => setOpen(null)}
        title="New project"
      >
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault()
            setOpen(null)
          }}
        >
          <Input label="Name" />
          <div data-form-actions className="flex justify-end gap-2">
            <Button type="submit">Save</Button>
          </div>
        </form>
      </FormSheet>
    </Row>
  )
}
