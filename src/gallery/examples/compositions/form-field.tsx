"use client"
import { FormField, Input } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

export function Preview() {
  return (
    <FormField label="Full name" hint="As on the ID card">
      {(c) => (
        <Input
          id={c.id}
          aria-describedby={c["aria-describedby"]}
          defaultValue="Ananya Rao"
        />
      )}
    </FormField>
  )
}

export function Variants() {
  return (
    <Stack>
      <Row label="With hint" col>
        <FormField label="Full name" hint="As on the ID card">
          {(c) => (
            <Input
              id={c.id}
              aria-describedby={c["aria-describedby"]}
              defaultValue="Ananya Rao"
            />
          )}
        </FormField>
      </Row>
      <Row label="Required" col>
        <FormField label="Work email" required>
          {(c) => (
            <Input
              id={c.id}
              type="email"
              aria-required={c["aria-required"]}
              aria-describedby={c["aria-describedby"]}
            />
          )}
        </FormField>
      </Row>
      <Row label="With an error" col>
        <FormField label="Phone" error="Enter a 10 digit number">
          {(c) => (
            <Input
              id={c.id}
              defaultValue="98765"
              aria-invalid={c["aria-invalid"]}
              aria-describedby={c["aria-describedby"]}
            />
          )}
        </FormField>
      </Row>
    </Stack>
  )
}
