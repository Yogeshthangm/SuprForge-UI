"use client"
import { Button, Dialog, DialogClose } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

export function Preview() {
  return (
    <Dialog
      trigger={<Button variant="outline">Open dialog</Button>}
      title="Edit profile"
      description="Demo data"
    >
      Content
    </Dialog>
  )
}

export function Variants() {
  return (
    <Stack>
      <Row label="With a footer">
        <Dialog
          trigger={<Button variant="outline">Edit profile</Button>}
          title="Edit profile"
          description="Changes are not saved in the demo."
          footer={
            <>
              <DialogClose>
                <Button variant="outline">Cancel</Button>
              </DialogClose>
              <DialogClose>
                <Button>Save</Button>
              </DialogClose>
            </>
          }
        >
          <p className="text-sm">Ananya Rao, HR Manager.</p>
        </Dialog>
      </Row>
    </Stack>
  )
}
