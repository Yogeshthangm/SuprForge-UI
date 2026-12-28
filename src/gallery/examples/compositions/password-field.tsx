"use client"
import { z } from "zod"
import {
  Form,
  PasswordInput,
  blurThenChange,
  useSuprForm,
} from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

const Schema = z.object({
  password: z.string().min(8, "Use at least 8 characters"),
})

function Bound({ initial }: { initial: string }) {
  const form = useSuprForm({
    defaultValues: { password: initial },
    ...blurThenChange(Schema),
    onSubmit: async () => {},
  })
  return (
    <Form form={form} label="New password" className="max-w-sm gap-3">
      <form.AppField name="password">
        {(f) => (
          <f.PasswordField
            label="New password"
            hint="At least 8 characters"
            autoComplete="new-password"
            required
          />
        )}
      </form.AppField>
    </Form>
  )
}

export function Preview() {
  return <PasswordInput aria-label="Password" defaultValue="demo-password" />
}

export function Variants() {
  return (
    <Stack>
      <Row label="PasswordInput: a show and hide button">
        <PasswordInput aria-label="Password" defaultValue="demo-password" />
      </Row>
      <Row
        label="PasswordField bound to a form (leave it short, then tab away)"
        col
      >
        <Bound initial="short" />
      </Row>
    </Stack>
  )
}
