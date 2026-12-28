"use client"
import { z } from "zod"
import {
  Form,
  blurThenChange,
  useSuprForm,
} from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

const Schema = z.object({
  fullName: z.string().min(2, "Enter at least 2 letters"),
  email: z.string().email("Enter a valid email"),
})

function Demo({ initial }: { initial: { fullName: string; email: string } }) {
  const form = useSuprForm({
    defaultValues: initial,
    ...blurThenChange(Schema),
    onSubmit: async () => {},
  })
  return (
    <Form
      form={form}
      label="Person"
      labels={{ fullName: "Full name", email: "Email" }}
      className="max-w-md gap-4"
    >
      <form.AppField name="fullName">
        {(f) => <f.RuleField label="Full name" rule="name" required />}
      </form.AppField>
      <form.AppField name="email">
        {(f) => <f.RuleField label="Email" rule="email" required />}
      </form.AppField>
      <div>
        <form.AppForm>
          <form.SubmitButton pendingLabel="Saving…">
            Save person
          </form.SubmitButton>
        </form.AppForm>
      </div>
    </Form>
  )
}

export function Preview() {
  return (
    <Demo
      initial={{ fullName: "Ananya Rao", email: "ananya.rao@suprworks.demo" }}
    />
  )
}

export function Variants() {
  return (
    <Stack>
      <Row label="Filled in (TanStack Form with a Zod schema)" col>
        <Demo
          initial={{
            fullName: "Ananya Rao",
            email: "ananya.rao@suprworks.demo",
          }}
        />
      </Row>
      <Row label="Empty: leave a field to see its error" col>
        <Demo initial={{ fullName: "", email: "" }} />
      </Row>
    </Stack>
  )
}
