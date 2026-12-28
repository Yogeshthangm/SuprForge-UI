"use client"
import { AuthLayout, Button, Input } from "@solonomous/solonomous-supr-ui"

import { Frame, Thumb } from "../../demo"

function Screen() {
  return (
    <AuthLayout
      as="div"
      brand="SuprWorks"
      media={
        <div className="bg-accent-soft text-accent-text flex h-full min-h-40 items-center justify-center p-8">
          Demo media panel
        </div>
      }
      footer={<span className="text-fg-muted text-xs">Demo data</span>}
      className="h-full min-h-0 overflow-auto"
    >
      <form
        className="flex w-full max-w-sm flex-col gap-3"
        aria-label="Sign in"
      >
        <Input
          label="Email"
          type="email"
          defaultValue="ananya.rao@suprworks.demo"
        />
        <Button type="button">Sign in</Button>
      </form>
    </AuthLayout>
  )
}

/** The whole sign-in screen at desktop size, drawn at a quarter of its size. */
export function Preview() {
  return (
    <Thumb>
      <Screen />
    </Thumb>
  )
}

export function Variants() {
  return (
    <Frame height="h-[28rem]">
      <Screen />
    </Frame>
  )
}
