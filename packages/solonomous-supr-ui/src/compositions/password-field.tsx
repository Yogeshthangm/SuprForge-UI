"use client"

import { useStore } from "@tanstack/react-form"
import { Eye, EyeOff } from "lucide-react"
import { useContext, useEffect, useId, useState, type Ref } from "react"

import { Input, type InputProps } from "../components/input"
import { cn } from "../lib/cn"
import {
  FormField,
  SecretFieldsContext,
  toFieldMessages,
  useFieldContext,
} from "./form-field"

/**
 * PasswordInput: a password box with an eye button that shows or hides what was typed. Ported from the old HRMS
 * `PasswordInput` onto the pack `Input`: the toggle keeps `aria-pressed` / `aria-controls` and a label that names what
 * it will do ("Show password" / "Hide password"); the box keeps its width while the button sits inside it; the cap of
 * the 256-character password rule is the default `maxLength`.
 */
export type PasswordInputProps = Omit<InputProps, "type"> & {
  ref?: Ref<HTMLInputElement>
}

export function PasswordInput({
  className,
  id,
  disabled,
  maxLength = 256,
  ref,
  ...props
}: PasswordInputProps) {
  const [shown, setShown] = useState(false)
  const fallbackId = useId()
  const inputId = id ?? fallbackId
  return (
    <div className="relative">
      <Input
        {...(ref ? ({ ref } as object) : {})}
        id={inputId}
        type={shown ? "text" : "password"}
        disabled={disabled}
        maxLength={maxLength}
        autoCapitalize="none"
        spellCheck={false}
        className={cn("pr-11", className)}
        {...props}
      />
      <button
        type="button"
        aria-label={shown ? "Hide password" : "Show password"}
        aria-pressed={shown}
        aria-controls={inputId}
        disabled={disabled}
        onClick={() => setShown((v) => !v)}
        className="text-fg-muted hover:text-fg rounded-pill absolute inset-y-0 right-1 my-auto flex size-8 items-center justify-center focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-not-allowed"
      >
        {shown ? (
          <EyeOff className="size-4" aria-hidden />
        ) : (
          <Eye className="size-4" aria-hidden />
        )}
      </button>
    </div>
  )
}

/**
 * PasswordField: the form field for a password (`<form.AppField name="password">{(f) => <f.PasswordField label=… />}`).
 * Bound to TanStack Form like `TextField`: errors show after the field lost focus once or a submit was attempted, tied
 * to the box with `aria-describedby`. Secret: the enclosing `Form`'s confirm-changes step never lists it, by default or when `confirm.fields` names it.
 */
export function PasswordField({
  label,
  hint,
  required,
  disabled,
  placeholder,
  autoComplete = "current-password",
}: {
  label: string
  hint?: string
  required?: boolean
  disabled?: boolean
  placeholder?: string
  autoComplete?: "current-password" | "new-password"
}) {
  const field = useFieldContext<string>()
  // Secret: the confirm-changes step of the enclosing Form never lists this field, even when asked to.
  const secrets = useContext(SecretFieldsContext)
  const fieldName = field.name
  useEffect(() => {
    secrets?.add(fieldName)
  }, [secrets, fieldName])
  const attempts = useStore(field.form.store, (s) => s.submissionAttempts)
  const meta = useStore(field.store, (s) => s.meta)
  const error =
    meta.isBlurred || attempts > 0 ? toFieldMessages(meta.errors)[0] : undefined
  return (
    <FormField label={label} hint={hint} error={error} required={required}>
      {/* eslint-disable-next-line @typescript-eslint/no-unused-vars -- labelId names a group control and must not reach the DOM; the label element names this box through its id */}
      {({ labelId, ...control }) => (
        <PasswordInput
          {...control}
          name={field.name}
          value={field.state.value ?? ""}
          onChange={(e) => field.handleChange(e.target.value)}
          onBlur={field.handleBlur}
          disabled={disabled}
          placeholder={placeholder}
          autoComplete={autoComplete}
        />
      )}
    </FormField>
  )
}
