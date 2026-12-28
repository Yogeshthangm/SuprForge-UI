"use client"
import { Button, toast } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

export function Preview() {
  return (
    <Button variant="outline" onClick={() => toast.success("Saved")}>
      Show a toast
    </Button>
  )
}

export function Variants() {
  return (
    <Stack>
      <Row label="Tones (shown by the app's Toaster)">
        <Button variant="outline" onClick={() => toast("Draft saved")}>
          Neutral
        </Button>
        <Button
          variant="outline"
          onClick={() => toast.success("Leave approved")}
        >
          Success
        </Button>
        <Button variant="outline" onClick={() => toast.error("Could not save")}>
          Error
        </Button>
        <Button
          variant="outline"
          onClick={() => toast.info("Payroll closes Friday")}
        >
          Info
        </Button>
      </Row>
      <Row label="With a description and an action">
        <Button
          variant="outline"
          onClick={() =>
            toast("Request sent", {
              description: "Rohan Mehta will decide.",
              action: { label: "Undo", onClick: () => {} },
            })
          }
        >
          With action
        </Button>
      </Row>
    </Stack>
  )
}
