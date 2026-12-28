"use client"

import {
  createFormHook,
  defaultValidationLogic,
  useStore,
  type FormAsyncValidateOrFn,
  type FormOptions,
  type FormValidateOrFn,
  type StandardSchemaV1,
  type ValidationLogicFn,
} from "@tanstack/react-form"
import { CircleAlert } from "lucide-react"
import {
  useCallback,
  useContext,
  useState,
  useEffect,
  useId,
  useRef,
  type ComponentType,
  type FormEvent,
  type ReactNode,
} from "react"

import { Alert } from "../components/alert"
import { Button, type ButtonProps } from "../components/button"
import { Spinner } from "../components/spinner"
import { toast } from "../components/toaster"
import { cn } from "../lib/cn"
import {
  useConfirm,
  useMaybeConfirm,
  type ConfirmTone,
} from "./confirm-provider"
import {
  CheckboxField,
  RuleField,
  SelectField,
  TextareaField,
  TextField,
  fieldContext,
  formContext,
  SecretFieldsContext,
  toFieldMessages,
  useFormContext,
} from "./form-field"
import { PasswordField } from "./password-field"

/** Submit button bound to the form: disabled while submitting, so a pending request cannot be sent twice. */
function SubmitButton({
  children,
  pendingLabel = "Saving…",
  disabled,
  ...buttonProps
}: {
  children: ReactNode
  pendingLabel?: string
} & Pick<
  ButtonProps,
  // P6: `padding` (the opt-in wide md button) passes through like the other look props
  "variant" | "size" | "shape" | "padding" | "className" | "disabled"
>) {
  const form = useFormContext()
  const submitting = useStore(form.store, (s) => s.isSubmitting)
  // P4b-2 (H7): while pending the button is aria-busy and named by the pending label alone; the spinner is decorative
  // then (it keeps its own "Saving" name only when the pending label is empty).
  const spinner = <Spinner size="sm" label="Saving" />
  return (
    <Button
      {...buttonProps}
      type="submit"
      disabled={submitting || Boolean(disabled)}
      aria-busy={submitting || undefined}
    >
      {submitting ? (
        pendingLabel ? (
          <span aria-hidden="true" className="inline-flex">
            {spinner}
          </span>
        ) : (
          spinner
        )
      ) : null}
      {submitting ? pendingLabel : children}
    </Button>
  )
}

/**
 * TanStack Form with the library's fields. Validate with a Zod schema (any Standard Schema) through `validators`:
 *
 *   const form = useSuprForm({
 *     defaultValues: { email: "" },
 *     validators: { onChange: z.object({ email: z.email() }) },
 *     onSubmit: async ({ value }) => save(value),
 *   })
 *   <Form form={form}>
 *     <form.AppField name="email">{(f) => <f.TextField label="Email" required />}</form.AppField>
 *     <form.AppForm><form.SubmitButton>Save</form.SubmitButton></form.AppForm>
 *   </Form>
 */
const { useAppForm: useAppFormBase, withForm } = createFormHook({
  fieldContext,
  formContext,
  fieldComponents: {
    TextField,
    TextareaField,
    SelectField,
    CheckboxField,
    PasswordField,
    RuleField,
  },
  formComponents: { SubmitButton },
})

export { withForm }

type SyncV<T> = undefined | FormValidateOrFn<T>
type AsyncV<T> = undefined | FormAsyncValidateOrFn<T>
type StrictValidators<T> = NonNullable<
  FormOptions<
    T,
    SyncV<T>,
    SyncV<T>,
    AsyncV<T>,
    SyncV<T>,
    AsyncV<T>,
    SyncV<T>,
    AsyncV<T>,
    SyncV<T>,
    AsyncV<T>,
    AsyncV<T>,
    unknown
  >["validators"]
>
/**
 * A validator slot also takes a Standard Schema (Zod) whose input type has optional or unknown fields: TanStack's own
 * type needs the schema input to equal the form values exactly, which an `optional()` field never does.
 */
export type SuprValidators<T> = {
  [K in keyof StrictValidators<T>]?: StrictValidators<T>[K] extends
    number | undefined
    ? StrictValidators<T>[K]
    : StrictValidators<T>[K] | StandardSchemaV1<any, unknown> // eslint-disable-line @typescript-eslint/no-explicit-any -- the schema input is deliberately not compared with the form values
}

export type SuprFormOptions<T, TSubmitMeta = unknown> = Omit<
  FormOptions<
    T,
    SyncV<T>,
    SyncV<T>,
    AsyncV<T>,
    SyncV<T>,
    AsyncV<T>,
    SyncV<T>,
    AsyncV<T>,
    SyncV<T>,
    AsyncV<T>,
    AsyncV<T>,
    TSubmitMeta
  >,
  "validators"
> & { validators?: SuprValidators<T> }

/**
 * `useAppForm` with the library's fields; validators accept Zod schemas with optional or unknown fields without a cast
 * (the library's `useSuprForm` of earlier versions rejected them).
 */
export function useSuprForm<TFormData, TSubmitMeta = unknown>(
  options: SuprFormOptions<TFormData, TSubmitMeta>
): ReturnType<
  typeof useAppFormBase<
    TFormData,
    SyncV<TFormData>,
    SyncV<TFormData>,
    AsyncV<TFormData>,
    SyncV<TFormData>,
    AsyncV<TFormData>,
    SyncV<TFormData>,
    AsyncV<TFormData>,
    SyncV<TFormData>,
    AsyncV<TFormData>,
    AsyncV<TFormData>,
    TSubmitMeta
  >
> {
  // TanStack's default validation logic only runs (and so only clears `onServer` errors) when `validators` is set.
  return useAppFormBase({
    ...options,
    validators: options.validators ?? {},
  } as never) as never
}

/**
 * Put a server's rejection on a form: each field's message shows on its field and the next edit, blur or submit clears
 * it (TanStack's `onServer` error map). Any edit or blur clears every server error at once (all fields and the form
 * error), not only the one on the field that changed: that is TanStack's model. `fieldErrors` maps a field name
 * (dotted for nested, `address.city`) to a message or a list of messages (the first is shown). `formError` is a message
 * for the form as a whole (shown in the error summary). Returns true when anything was set. Call it from `onSubmit`
 * after a failed request.
 */
export function applyServerErrors(
  form: { setErrorMap(map: never): void },
  fieldErrors: Record<string, string | string[]>,
  formError?: string
): boolean {
  const fields: Record<string, string> = {}
  for (const [name, messages] of Object.entries(fieldErrors)) {
    const first = Array.isArray(messages) ? messages[0] : messages
    if (first) fields[name] = first
  }
  const any = Object.keys(fields).length > 0
  if (!any && !formError) return false
  form.setErrorMap({
    onServer: formError ? { form: formError, fields } : { fields },
  } as never)
  return true
}

/**
 * Validate on blur first, then on change once the field has lost focus once or a submit was attempted (the old HRMS
 * form's "onTouched" timing). Opt-in, so the pack default (`validators.onChange`) is unchanged:
 *
 *   const form = useSuprForm({
 *     defaultValues: { email: "" },
 *     ...blurThenChange(z.object({ email: z.email() })),
 *     onSubmit: async ({ value }) => save(value),
 *   })
 *
 * It runs the schema as the form's `onDynamic` validator. Before a field is touched, typing runs no validation at all.
 */
export const blurThenChangeLogic: ValidationLogicFn = (props) => {
  const { event, form, validators } = props
  let baseList: Parameters<
    Parameters<ValidationLogicFn>[0]["runValidation"]
  >[0]["validators"] = []
  defaultValidationLogic({
    ...props,
    runValidation: (p) => {
      baseList = p.validators
    },
  })
  let dynamic = event.type === "blur" || event.type === "submit"
  if (event.type === "change") {
    const attempts: number = props.group
      ? props.group.state.meta.submissionAttempts
      : form.state.submissionAttempts
    // A form-level validator runs without the name of the field that changed: any blurred field opens validation on
    // change (a field that was never blurred still shows no error: the fields only display after their own blur).
    const metas: Array<{ isBlurred?: boolean } | undefined> = event.fieldName
      ? [form.getFieldMeta(event.fieldName as never)]
      : Object.values(form.state.fieldMeta ?? {})
    dynamic = attempts > 0 || metas.some((m) => m?.isBlurred)
  }
  return props.runValidation({
    validators: dynamic
      ? [
          ...baseList,
          {
            fn: event.async
              ? validators?.onDynamicAsync
              : validators?.onDynamic,
            cause: "dynamic",
          },
        ]
      : baseList,
    form,
  })
}

/** Options for `useSuprForm` that validate `schema` on blur, then on change (see `blurThenChangeLogic`). */
export function blurThenChange<S>(schema: S) {
  return {
    validationLogic: blurThenChangeLogic,
    // A schema is typed loosely (its input may have optional or unknown fields); a function validator keeps its type.
    validators: {
      onDynamic: schema as S extends StandardSchemaV1
        ? StandardSchemaV1<any, unknown> // eslint-disable-line @typescript-eslint/no-explicit-any -- see SuprValidators
        : S,
    },
  } as const
}

/** Reads one slice of a form store; the selector names the state shape it needs (the value type of the form does not matter). */
function useFormState<S, T>(store: unknown, select: (state: S) => T): T {
  return useStore(store as never, select as never) as T
}

/** The part of a TanStack form that `Form` needs (any value type). */
export interface FormLike {
  handleSubmit: () => Promise<void> | void
  /** The form's store. Its state type depends on the form's value type, so `Form` reads it only through `useFormState`. */
  store: unknown
  AppForm: ComponentType<{ children?: ReactNode }>
  /** Read by the confirm-changes step (the values the form started from). */
  options?: { defaultValues?: unknown }
  /** Used by the confirm-changes step to validate before asking. */
  validateAllFields?: (cause: "submit") => Promise<unknown>
  validate?: (cause: "submit") => unknown
}

/** A field in the confirm-changes list: its label, or a label with a function that formats its value. */
export type FormConfirmField =
  string | { label: string; show?: (value: unknown) => string }

export interface FormConfirm {
  title: string
  confirmLabel?: string
  variant?: ConfirmTone
  /** A line above the change list, e.g. what happens next. */
  /** A line above the change list, e.g. what happens next. Phrasing content only (text, `span`, `strong`): the dialog description is a paragraph. */
  note?: ReactNode
  /**
   * The fields to compare, by name (nested names use dots, "address.city"), in list order; default: the `labels` of the
   * form. Leave out what must never be shown (a password).
   */
  fields?: Record<string, FormConfirmField>
}

export interface FormProps {
  form: FormLike
  children: ReactNode
  /** Field labels for the error summary, by field name (default: the name). */
  labels?: Record<string, string>
  /** The form's accessible name (`aria-label`). */
  label?: string
  className?: string
  /**
   * After a failed submit show "n fields need attention" in a danger `Alert` (instead of the problem list) and a toast
   * naming the first problems, then focus the first invalid field.
   */
  attention?: boolean
  /**
   * Before a valid form is submitted, ask through `useConfirm()` with the list of changed fields from old to new value.
   * Needs `<ConfirmProvider>` above the form. Cancel stops the submit.
   */
  confirm?: FormConfirm
}

// ── The change list a confirm shows ────────────────────────────────────────────────────────
type Change = { label: string; from: string; to: string }

const text = (v: unknown) =>
  typeof v === "string" ? v : v == null ? "" : String(v)
const blank = (v: unknown) => v === undefined || v === null || v === ""

function getPath(source: unknown, name: string): unknown {
  return name
    .split(/[.[\]]+/)
    .filter(Boolean)
    .reduce<unknown>(
      (acc, key) =>
        acc && typeof acc === "object"
          ? (acc as Record<string, unknown>)[key]
          : undefined,
      source
    )
}

function changesOf(
  fields: Record<string, FormConfirmField>,
  before: unknown,
  after: unknown
): Change[] {
  const out: Change[] = []
  for (const [name, def] of Object.entries(fields)) {
    const label = typeof def === "string" ? def : def.label
    const show = (typeof def === "string" ? undefined : def.show) ?? text
    const was = getPath(before, name)
    const now = getPath(after, name)
    if (blank(was) && blank(now)) continue
    const from = blank(was) ? "" : show(was)
    const to = blank(now) ? "" : show(now)
    if (from !== to) out.push({ label, from, to })
  }
  return out
}

/** Spans with list roles: the confirm dialog's description is a paragraph, which cannot hold a `ul`. */
function ChangeList({
  changes,
  note,
}: {
  changes: Change[]
  note?: ReactNode
}) {
  return (
    <span data-change-summary className="flex w-full flex-col gap-3 text-left">
      {note ? <span className="block">{note}</span> : null}
      {changes.length === 0 ? (
        <span className="block">No fields have changed.</span>
      ) : (
        <span
          role="list"
          aria-label="What changes"
          className="rounded-surface flex flex-col divide-y divide-border border border-border"
        >
          {changes.map((c) => (
            <span
              role="listitem"
              key={c.label}
              className="flex items-baseline justify-between gap-4 px-4 py-2.5"
            >
              <span className="text-fg-muted shrink-0 text-xs">{c.label}</span>
              <span className="text-fg min-w-0 text-right text-sm font-medium break-words">
                {c.from ? (
                  <span className="text-fg-muted block text-xs font-normal line-through">
                    {c.from}
                    <span className="sr-only"> changes to</span>
                  </span>
                ) : null}
                {c.to || <span className="text-fg-muted">Cleared</span>}
              </span>
            </span>
          ))}
        </span>
      )}
    </span>
  )
}

/**
 * Unsaved-changes guard: the browser asks before closing or reloading a dirty form (`beforeunload`), and
 * `guard(fn)` asks in-app ("Discard unsaved changes?") before running `fn`, for example a Cancel or a link. Needs
 * `<ConfirmProvider>`. Get `dirty` from `useFormDirty(form)`.
 */
export function useUnsavedChanges(
  dirty: boolean
): (proceed: () => void) => void {
  const confirm = useConfirm()
  useEffect(() => {
    if (!dirty) return
    const onBefore = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener("beforeunload", onBefore)
    return () => window.removeEventListener("beforeunload", onBefore)
  }, [dirty])
  return useCallback(
    (proceed: () => void) => {
      if (!dirty) {
        proceed()
        return
      }
      void confirm({
        title: "Discard unsaved changes?",
        body: "Your changes in this form have not been saved.",
        confirmLabel: "Discard",
        cancelLabel: "Keep editing",
        variant: "danger",
      }).then((ok) => {
        if (ok) proceed()
      })
    },
    [confirm, dirty]
  )
}

/** True while the form's values differ from its defaults (clean again when a value returns to its default). */
export function useFormDirty(form: Pick<FormLike, "store">): boolean {
  return useFormState(
    form.store,
    (s: { isDefaultValue: boolean }) => !s.isDefaultValue
  )
}

/**
 * The value of one field by name (nested with dots), re-rendering when it changes. Inside `<Form>` it reads the form
 * from context (the old `useWatch({ name })`); pass `form` to use it elsewhere. Equivalent to
 * `useStore(form.store, (s) => s.values.name)`.
 */
export function useWatch<T = unknown>({
  name,
  form,
}: {
  name: string
  form?: Pick<FormLike, "store">
}): T {
  const fromContext = useContext(formContext) as Pick<FormLike, "store"> | null
  const source = form ?? fromContext
  if (!source)
    throw new Error("useWatch needs <Form> above it, or a form option")
  const value = useFormState(source.store, (s: { values: unknown }) =>
    getPath(s.values, name)
  )
  return value as T
}

/** The first control that is marked invalid, or a focusable inside the element that is. */
function firstInvalidControl(root: HTMLElement | null): HTMLElement | null {
  const focusable = "input, select, textarea, button, [tabindex]"
  for (const marked of root?.querySelectorAll<HTMLElement>(
    '[aria-invalid="true"], [data-invalid]'
  ) ?? []) {
    // A label marked invalid points at its control; a wrapper holds it.
    const target =
      marked instanceof HTMLLabelElement
        ? (marked.control ?? null)
        : marked.matches(focusable)
          ? marked
          : marked.querySelector<HTMLElement>(focusable)
    if (target) return target
  }
  return null
}

/**
 * The form element for a TanStack form: submits through the form (`noValidate`, the schema validates), shows a summary
 * of the problems after a failed submit and moves focus to the first invalid field. Wrap submit controls in
 * `form.AppForm`.
 */
export function Form({
  form,
  children,
  labels,
  label,
  className,
  attention,
  confirm,
}: FormProps) {
  const ref = useRef<HTMLFormElement>(null)
  const summaryId = useId()
  const askConfirm = useMaybeConfirm()
  const [secrets] = useState(() => new Set<string>())
  const attempts: number = useFormState(
    form.store,
    (s: { submissionAttempts: number }) => s.submissionAttempts
  )
  type Meta = { errors: unknown[]; errorMap?: Record<string, unknown> }
  const fieldMeta: Record<string, Meta> = useFormState(
    form.store,
    (s: { fieldMeta: Record<string, Meta> }) => s.fieldMeta
  )
  // Client-side problems only: errors a server rejection put on the form (the `onServer` slot: `applyServerErrors`,
  // `setErrorMap`) show inline on their field and are not repeated in the summary, the toast or by moving focus.
  const clientErrors = (meta: Meta): unknown[] =>
    meta.errorMap
      ? Object.entries(meta.errorMap)
          .filter(([key]) => key !== "onServer")
          .map(([, value]) => value)
          .flat()
      : (meta.errors ?? [])
  const invalid = Object.entries(fieldMeta).flatMap(([name, meta]) =>
    toFieldMessages(clientErrors(meta))
      .slice(0, 1)
      .map((message) => ({ name, message }))
  )
  // Form-level errors (a server rejection that names no field, or a cross-field rule).
  const rawFormErrors: unknown[] =
    useFormState(form.store, (s: { errors: unknown[] }) => s.errors) ?? []
  const formErrors: string[] = toFieldMessages(rawFormErrors)
  const formErrorMap: Record<string, unknown> | undefined = useFormState(
    form.store,
    (s: { errorMap?: Record<string, unknown> }) => s.errorMap
  )
  const rawClientFormErrors: unknown[] = formErrorMap
    ? Object.entries(formErrorMap)
        .filter(([key]) => key !== "onServer")
        .map(([, value]) => value)
        .flat()
    : rawFormErrors
  const showSummary =
    attempts > 0 && (invalid.length > 0 || formErrors.length > 0)

  // After a failed submit, focus the first invalid control (and with `attention`, toast the problems), once per attempt
  // (the errors render in the same pass).
  const focusedFor = useRef(0)
  const hasInvalid = invalid.length > 0
  // For the attention alert and toast: the fields with a problem, or else the form-level messages that are real text
  // (a schema validator also leaves a map of issues in the form errors, which is not a message).
  const attentionMessages = hasInvalid
    ? invalid.map((e) => e.message)
    : toFieldMessages(
        rawClientFormErrors.filter(
          (e) =>
            typeof e === "string" ||
            (typeof e === "object" && e !== null && "message" in e)
        )
      )
  const messages = [...new Set(attentionMessages)]
  const latest = useRef({ messages, attention })
  useEffect(() => {
    latest.current = { messages, attention }
  })
  useEffect(() => {
    if (
      attempts > focusedFor.current &&
      (hasInvalid || latest.current.messages.length > 0)
    ) {
      focusedFor.current = attempts
      const { messages: all, attention: toastIt } = latest.current
      if (toastIt && all.length) {
        const head =
          all.length === 1 ? "Check this field" : `Check ${all.length} fields`
        const more = all.length > 3 ? ` and ${all.length - 3} more` : ""
        toast.error(`${head}: ${all.slice(0, 3).join(" · ")}${more}`)
      }
      firstInvalidControl(ref.current)?.focus()
    }
  }, [attempts, hasInvalid, messages.length])

  /** Submit, after the confirm-changes step when asked: validate first, so an invalid form shows its errors instead. */
  async function submitWithConfirm(
    ask: FormConfirm,
    confirmFn: ReturnType<typeof useConfirm>
  ) {
    await form.validateAllFields?.("submit")
    await form.validate?.("submit")
    const formState = (
      form.store as { state: { isValid: boolean; values: unknown } }
    ).state
    if (formState.isValid) {
      const state = formState
      const wanted = ask.fields ?? labels ?? {}
      // Secret fields (passwords) are never listed, whatever the caller asks for.
      const fields = Object.fromEntries(
        Object.entries(wanted).filter(([name]) => !secrets.has(name))
      )
      const changes = changesOf(
        fields,
        form.options?.defaultValues,
        state.values
      )
      const yes = await confirmFn({
        title: ask.title,
        body: <ChangeList changes={changes} note={ask.note} />,
        wide: true,
        ...(ask.confirmLabel ? { confirmLabel: ask.confirmLabel } : {}),
        ...(ask.variant ? { variant: ask.variant } : {}),
      })
      if (!yes) return
    }
    await form.handleSubmit()
  }

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    event.stopPropagation()
    if (confirm) {
      if (!askConfirm)
        throw new Error("A Form that confirms needs <ConfirmProvider> above it")
      void submitWithConfirm(confirm, askConfirm)
      return
    }
    void form.handleSubmit()
  }

  return (
    <form
      ref={ref}
      noValidate
      aria-label={label}
      onSubmit={onSubmit}
      aria-describedby={showSummary ? summaryId : undefined}
      className={cn("flex flex-col gap-4", className)}
    >
      {showSummary && attention && attentionMessages.length > 0 ? (
        <Alert
          id={summaryId}
          data-slot="form-error-summary"
          tone="danger"
          icon={<CircleAlert className="size-4" />}
        >
          {attentionMessages.length === 1
            ? "1 field needs attention"
            : `${attentionMessages.length} fields need attention`}
        </Alert>
      ) : null}
      {showSummary && !(attention && attentionMessages.length > 0) ? (
        <div
          id={summaryId}
          role="alert"
          data-slot="form-error-summary"
          className="rounded-control bg-danger-soft border-danger border px-3 py-2 text-sm"
        >
          {invalid.length > 0 ? (
            <p className="font-semibold">
              Fix{" "}
              {invalid.length === 1
                ? "this problem"
                : `these ${invalid.length} problems`}{" "}
              to continue
            </p>
          ) : null}
          <ul className="mt-1 list-disc pl-5">
            {formErrors.map((message) => (
              <li key={message}>{message}</li>
            ))}
            {invalid.map((e) => (
              <li key={e.name}>
                {labels?.[e.name] ?? e.name}: {e.message}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <SecretFieldsContext.Provider value={secrets}>
        <form.AppForm>{children}</form.AppForm>
      </SecretFieldsContext.Provider>
    </form>
  )
}
