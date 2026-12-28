"use client"
import { Button, ReasonDialog } from "@solonomous/solonomous-supr-ui"
import { useState } from "react"

export function Preview() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Reject
      </Button>
      {open ? (
        <ReasonDialog
          title="Reject this card"
          description="It goes back to Pending with your reason."
          label="Reason"
          action="Reject"
          onRun={async () => {}}
          onClose={() => setOpen(false)}
        />
      ) : null}
    </>
  )
}
