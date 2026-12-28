"use client"
/**
 * `RichTextEditor` 1.0.0 (plan `apps/solonomous-suprworks/blueprints/2026-12-14-rich-report-and-fun-attendance`, piece
 * R3, decisions RR-1 and RR-13 to RR-16; the contract is the plan's "Appendix 2: the kit contracts").
 * `__tests__/rich-text-editor.test.tsx` proves what jsdom can; typing, formatting, paste and upload are proved in the
 * browser spec `apps/solonomous-suprworks/e2e/work-report-rich-writes.spec.ts`.
 *
 * A labelled field whose value is a document, edited with Tiptap 3 (3.34.0, MIT): the kit `FormField` (label with the
 * required mark, hint, announced error), then a frame holding a toolbar (`role="toolbar"`, "Formatting", Base UI
 * `Toolbar`: one tab stop, arrow keys between its buttons) over the editable area (`role="textbox"`, multi-line, named
 * by the label, described by the hint and the error). The value is the editor's JSON: it is read when the editor is
 * made and whenever it changes to a document other than the one the editor last gave to `onChange`, so a controlled
 * field keeps its caret while the person types.
 *
 * What it holds is what the plan's RR-3 names (StarterKit's nodes and marks, headings 1 and 2 only, links that start
 * with http://, https:// or mailto:) and images. An image is Tiptap's image node extended: its attributes are
 * `imageId` and `alt`, it parses no `<img>` from pasted or dropped HTML, and it is drawn from `imageSrc(imageId)`,
 * never from an address in the document. An image enters only by upload (`onImageUpload`): Insert image, or a pasted
 * or dropped file. The type and size are checked first; while the file uploads its preview shows at half opacity, and
 * a refusal or a failed upload is said in a kit `Alert` under the box.
 *
 * The editor is made in the browser only (`immediatelyRender: false`): on the server and at the first paint a kit
 * `Skeleton` of the same height stands in its place, inside a `role="status"` named "Loading the editor".
 */
import { Toolbar } from "@base-ui/react/toolbar"
import { Image, type ImageOptions } from "@tiptap/extension-image"
import { CharacterCount, Placeholder } from "@tiptap/extensions"
import { Plugin, PluginKey, type EditorState } from "@tiptap/pm/state"
import { Decoration, DecorationSet } from "@tiptap/pm/view"
import {
  EditorContent,
  Extension,
  useEditor,
  useEditorState,
  type ChainedCommands,
  type Editor,
  type UseEditorOptions,
} from "@tiptap/react"
import { StarterKit } from "@tiptap/starter-kit"
import {
  Bold,
  Heading1,
  Heading2,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Quote,
  Redo2,
  Strikethrough,
  Underline,
  Undo2,
} from "lucide-react"
import {
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type FocusEvent,
  type ReactNode,
  type Ref,
} from "react"

import { FormField } from "../compositions/form-field"
import { RuleInput } from "../compositions/rule-input"
import { normalizeRule } from "../lib/field-rules"
import { Alert } from "./alert"
import { Button, IconButton } from "./button"
import { Input } from "./input"
import { Popover } from "./popover"
import type { RichTextValue } from "./rich-text-view"
import { Skeleton } from "./skeleton"
import { Tooltip } from "./tooltip"

export interface RichTextEditorProps {
  label: string
  hint?: string
  error?: string
  required?: boolean
  disabled?: boolean
  /** The document; null starts empty. */
  value: RichTextValue | null
  /** The editor's JSON after every change. */
  onChange: (value: RichTextValue) => void
  onBlur?: () => void
  placeholder?: string
  /** The most characters of text; typing past it is refused. */
  maxLength?: number
  /** Stores an image and gives its id. Without it there is no Insert image button and pasted files are ignored. */
  onImageUpload?: (file: File) => Promise<{ imageId: string }>
  /** The address of an image by its id. */
  imageSrc?: (imageId: string) => string | null | undefined
  /** Default "image/png,image/jpeg". */
  imageAccept?: string
  imageMaxBytes?: number
  /** What the editor says to a file it will not take. Default "This image cannot be used." */
  imageRefusal?: string
  name?: string
  fieldClassName?: string
}

/** A link the editor keeps: http, https or mailto, no space (the plan's `RICH_TEXT_LINK`, which the kit cannot import). */
const LINK = /^(?:https?:\/\/|mailto:)\S+$/i
const DEFAULT_ACCEPT = "image/png,image/jpeg"
const DEFAULT_REFUSAL = "This image cannot be used."
const LINK_REFUSAL =
  "Use an address that starts with https://, http:// or mailto:."
const EMPTY: RichTextValue = { type: "doc", content: [{ type: "paragraph" }] }
/** A transaction the typing stop lets through: the document set from `value`, an uploaded image put in. */
const OUTSIDE = "richTextOutside"

/*
 * The look: semantic tokens only. The frame repeats the kit field's literals (input.tsx: border, fill, radius, the
 * focus ring and the danger edge; no cross-file class map); the content repeats RichTextView's look, so a report reads
 * as it was written. The area is at least six lines tall and grows to twelve before it scrolls (`lh`: its own line
 * height); the placeholder is the empty first paragraph's `data-placeholder`.
 */
const FRAME =
  "w-full overflow-hidden rounded-[var(--sf-radius-field,var(--sf-radius-control))] border border-control bg-[var(--sf-field-bg,var(--sf-field-fill,var(--sf-surface)))] text-fg " +
  "transition-[border-color,box-shadow] duration-(--sf-duration-fast) ease-sf " +
  "has-[.ProseMirror-focused]:border-ring has-[.ProseMirror-focused]:ring-2 has-[.ProseMirror-focused]:ring-ring " +
  "data-[invalid]:border-[color:var(--sf-danger-border,var(--sf-danger,currentColor))] data-[disabled]:opacity-50"
const TOOLBAR = "flex flex-wrap items-center gap-0.5 border-b border-border p-1"
const SEPARATOR = "mx-1 h-5 w-px bg-border"
const PRESSED =
  "aria-pressed:bg-[var(--sf-accent-soft)] aria-pressed:text-accent-text"
const AREA =
  "min-h-[calc(6lh+1rem)] max-h-[calc(12lh+1rem)] overflow-y-auto px-3 py-2 text-sm leading-relaxed text-fg outline-none [overflow-wrap:anywhere] " +
  "aria-disabled:cursor-not-allowed [&>*+*]:mt-2 " +
  "[&_h1]:text-lg [&_h1]:font-semibold [&_h1]:leading-snug [&_h2]:text-base [&_h2]:font-semibold [&_h2]:leading-snug " +
  "[&_ul]:list-disc [&_ul]:ps-6 [&_ol]:list-decimal [&_ol]:ps-6 [&_li+li]:mt-1 " +
  "[&_blockquote]:border-s-2 [&_blockquote]:border-border-strong [&_blockquote]:ps-3 [&_blockquote]:text-fg-muted " +
  "[&_pre]:overflow-x-auto [&_pre]:rounded-control [&_pre]:bg-surface-2 [&_pre]:p-3 [&_pre]:font-mono [&_pre]:text-xs [&_pre]:leading-normal " +
  "[&_:not(pre)>code]:rounded-control [&_:not(pre)>code]:bg-surface-2 [&_:not(pre)>code]:px-1 [&_:not(pre)>code]:font-mono [&_:not(pre)>code]:text-[0.9em] " +
  "[&_a]:text-accent-text [&_a]:underline [&_a]:underline-offset-2 [&_hr]:border-border " +
  "[&_img]:block [&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-control " +
  "[&_.ProseMirror-selectednode]:outline-2 [&_.ProseMirror-selectednode]:outline-ring " +
  "[&_.is-editor-empty:first-child]:before:pointer-events-none [&_.is-editor-empty:first-child]:before:float-left " +
  "[&_.is-editor-empty:first-child]:before:h-0 [&_.is-editor-empty:first-child]:before:text-fg-subtle " +
  "[&_.is-editor-empty:first-child]:before:content-[attr(data-placeholder)]"
/** The upload's stand-in: its preview at half opacity, or a block of the image's place when there is no preview. */
const UPLOADING_IMAGE = "block h-auto max-w-full rounded-control opacity-50"
const UPLOADING_BLOCK =
  "block h-24 w-40 rounded-control bg-surface-3 opacity-50"

/** The image node: Tiptap's, extended (attributes `imageId` and `alt`; no `<img>` parsed; drawn through `resolveSrc`). */
interface RichImageOptions extends ImageOptions {
  resolveSrc: (imageId: string) => string | null | undefined
}

const RichImage = Image.extend<RichImageOptions>({
  addOptions() {
    return {
      inline: false,
      allowBase64: false,
      HTMLAttributes: {},
      resize: false,
      resolveSrc: () => null,
    }
  },
  addAttributes() {
    return {
      imageId: { default: null, rendered: false },
      alt: { default: null, rendered: false },
    }
  },
  // RR-16: an image enters only by upload. No `<img>` from pasted or dropped HTML, no `![alt](src)` rule, no setImage.
  parseHTML() {
    return []
  },
  renderHTML({ node }) {
    return [
      "img",
      {
        "data-image-id": String(node.attrs.imageId ?? ""),
        alt: typeof node.attrs.alt === "string" ? node.attrs.alt : "",
      },
    ]
  },
  addInputRules() {
    return []
  },
  addPasteRules() {
    return []
  },
  addCommands() {
    return {}
  },
  addNodeView() {
    const resolve = this.options.resolveSrc
    return ({ node }) => {
      const img = document.createElement("img")
      img.decoding = "async"
      img.draggable = true
      const draw = (attrs: Record<string, unknown>) => {
        const id = attrs.imageId
        const src = typeof id === "string" ? resolve(id) : null
        if (src) img.setAttribute("src", src)
        else img.removeAttribute("src")
        img.setAttribute("alt", typeof attrs.alt === "string" ? attrs.alt : "")
      }
      draw(node.attrs)
      return {
        dom: img,
        update: (next) => {
          if (next.type !== node.type) return false
          draw(next.attrs)
          return true
        },
      }
    }
  },
})

/** Uploads in progress: a widget per file at its place in the text, mapped through every change until it is done. */
type UploadMeta =
  { add: { id: object; pos: number; src: string | null } } | { remove: object }
const uploadsKey = new PluginKey<DecorationSet>("richTextUploads")

function uploadWidget(src: string | null): HTMLElement {
  if (!src) {
    const block = document.createElement("span")
    block.className = UPLOADING_BLOCK
    block.setAttribute("aria-hidden", "true")
    return block
  }
  const img = document.createElement("img")
  img.src = src
  img.alt = ""
  img.className = UPLOADING_IMAGE
  return img
}

const uploadsPlugin = () =>
  new Plugin<DecorationSet>({
    key: uploadsKey,
    state: {
      init: () => DecorationSet.empty,
      apply(tr, set) {
        let next = set.map(tr.mapping, tr.doc)
        const meta = tr.getMeta(uploadsKey) as UploadMeta | undefined
        if (meta && "add" in meta) {
          const { id, pos, src } = meta.add
          next = next.add(tr.doc, [
            Decoration.widget(pos, () => uploadWidget(src), { id }),
          ])
        } else if (meta && "remove" in meta) {
          next = next.remove(
            next.find(undefined, undefined, (spec) => spec.id === meta.remove)
          )
        }
        return next
      },
    },
    props: {
      decorations: (state) => uploadsKey.getState(state),
    },
  })

/** Where an upload's widget is now, or null when it is gone. */
function uploadAt(state: EditorState, id: object): number | null {
  const found = uploadsKey
    .getState(state)
    ?.find(undefined, undefined, (spec) => spec.id === id)
  return found && found[0] ? found[0].from : null
}

/** The type check: a MIME type, a `type/*` family (never SVG) or a `.ext` token. A UX check only; the caller's upload checks the bytes. */
function fits(file: File, accept: string, maxBytes: number | undefined) {
  if (maxBytes !== undefined && file.size > maxBytes) return false
  const tokens = accept
    .split(",")
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean)
  if (tokens.length === 0) return true
  const name = file.name.toLowerCase()
  const type = file.type.toLowerCase()
  return tokens.some((t) => {
    if (t.startsWith(".")) return name.endsWith(t)
    if (t.endsWith("/*"))
      return type.startsWith(t.slice(0, -1)) && type !== "image/svg+xml"
    return type === t
  })
}

const previewOf = (file: File) =>
  typeof URL.createObjectURL === "function" ? URL.createObjectURL(file) : null

/** What the parts made once read from the props of the latest render. */
interface Live {
  onChange: RichTextEditorProps["onChange"]
  placeholder: string | undefined
  maxLength: number | undefined
  imageSrc: RichTextEditorProps["imageSrc"]
  onImageUpload: RichTextEditorProps["onImageUpload"]
  upload: (files: File[], at: number) => void
  attrs: Record<string, string>
}

/**
 * The typing stop of `maxLength`: a change that would take the text past it is refused, unless it makes the text
 * shorter or comes from outside (the document set from `value`, an uploaded image put in). The count is the
 * character-count extension's, in code points. A paste past the stop is refused whole, never cut.
 */
const TypingStop = Extension.create<{ limit: () => number | undefined }>({
  name: "richTextTypingStop",
  addOptions() {
    return { limit: () => undefined }
  },
  addProseMirrorPlugins() {
    const { editor } = this
    const limit = this.options.limit
    return [
      new Plugin({
        filterTransaction(tr, state) {
          const max = limit()
          if (!tr.docChanged || !max || tr.getMeta(OUTSIDE)) return true
          const count = (node: typeof state.doc) =>
            editor.storage.characterCount.characters({ node })
          const after = count(tr.doc)
          return after <= max || after <= count(state.doc)
        },
      }),
    ]
  },
})

/** Paste and drop: files go to the upload, a foreign `<img>` is dropped from pasted HTML before it is read. */
const Files = Extension.create<{ live: () => Live }>({
  name: "richTextFiles",
  addOptions() {
    return { live: () => ({}) as Live }
  },
  addProseMirrorPlugins() {
    const live = this.options.live
    return [
      new Plugin({
        props: {
          transformPastedHTML: (html) => html.replace(/<img\b[^>]*>/gi, ""),
          handlePaste(view, event) {
            const files = [...(event.clipboardData?.files ?? [])]
            const text = event.clipboardData?.getData("text/plain") ?? ""
            // Text with a picture of itself (an office suite copies both) is pasted as text.
            if (files.length === 0 || text.trim() !== "") return false
            if (live().onImageUpload)
              live().upload(files, view.state.selection.from)
            return true
          },
          handleDrop(view, event, _slice, moved) {
            const files = [...(event.dataTransfer?.files ?? [])]
            if (moved || files.length === 0) return false
            event.preventDefault()
            if (live().onImageUpload)
              live().upload(
                files,
                view.posAtCoords({ left: event.clientX, top: event.clientY })
                  ?.pos ?? view.state.selection.from
              )
            return true
          },
        },
      }),
      uploadsPlugin(),
    ]
  },
})

type ToolButtonProps = Omit<
  ComponentProps<typeof Toolbar.Button>,
  "render" | "children" | "className"
> & {
  label: string
  icon: ReactNode
  /** Given for a button that toggles (`aria-pressed`); left out for one that does not. */
  pressed?: boolean
  ref?: Ref<HTMLButtonElement>
}

/**
 * A toolbar button: the kit `IconButton` as a Base UI `Toolbar.Button` (roving focus), with its name in a kit
 * `Tooltip`. It passes on the props and the ref it is given, so it can be a `Popover` trigger. A disabled button is
 * natively disabled and skipped by the arrow keys.
 */
function ToolButton({ label, icon, pressed, ref, ...props }: ToolButtonProps) {
  return (
    <Tooltip content={label}>
      <Toolbar.Button
        {...props}
        ref={ref}
        focusableWhenDisabled={false}
        {...(pressed === undefined ? {} : { "aria-pressed": pressed })}
        render={
          <IconButton label={label} size="sm" className={PRESSED}>
            {icon}
          </IconButton>
        }
      />
    </Tooltip>
  )
}

type Control = Parameters<ComponentProps<typeof FormField>["children"]>[0]

export function RichTextEditor({
  label,
  hint,
  error,
  required,
  fieldClassName,
  ...props
}: RichTextEditorProps) {
  return (
    <FormField
      label={label}
      hint={hint}
      error={error}
      required={required}
      group
      className={fieldClassName}
    >
      {(control) => <EditorField {...props} control={control} />}
    </FormField>
  )
}

type EditorFieldProps = Omit<
  RichTextEditorProps,
  "label" | "hint" | "error" | "required" | "fieldClassName"
> & { control: Control }

function EditorField({
  control,
  disabled = false,
  value,
  onChange,
  onBlur,
  placeholder,
  maxLength,
  onImageUpload,
  imageSrc,
  imageAccept = DEFAULT_ACCEPT,
  imageMaxBytes,
  imageRefusal = DEFAULT_REFUSAL,
  name,
}: EditorFieldProps) {
  const [message, setMessage] = useState<string | null>(null)
  const [uploading, setUploading] = useState(0)
  const fileRef = useRef<HTMLInputElement>(null)
  /** The document the editor shows: the last it gave to `onChange`, or the last `value` it was set from. */
  const showing = useRef<RichTextValue | null>(value)

  const attrs: Record<string, string> = {
    id: control.id,
    "aria-labelledby": control.labelId,
    "aria-multiline": "true",
    class: AREA,
  }
  if (control["aria-describedby"])
    attrs["aria-describedby"] = control["aria-describedby"]
  if (control["aria-required"]) attrs["aria-required"] = "true"
  if (control["aria-invalid"]) attrs["aria-invalid"] = "true"
  if (disabled) attrs["aria-disabled"] = "true"

  const upload = async (editor: Editor, files: File[], start: number) => {
    const send = onImageUpload
    if (!send) return
    let at = start
    for (const file of files) {
      if (!fits(file, imageAccept, imageMaxBytes)) {
        setMessage(imageRefusal)
        continue
      }
      setMessage(null)
      const id = {}
      const preview = previewOf(file)
      editor.view.dispatch(
        editor.state.tr.setMeta(uploadsKey, {
          add: { id, pos: at, src: preview },
        } satisfies UploadMeta)
      )
      setUploading((n) => n + 1)
      try {
        const { imageId } = await send(file)
        if (editor.isDestroyed) return
        if (typeof imageId !== "string" || !imageId)
          throw new Error(imageRefusal)
        const pos = uploadAt(editor.state, id) ?? editor.state.selection.from
        // One change: the stand-in leaves and the image takes its place.
        editor
          .chain()
          .command(({ tr }) => {
            tr.setMeta(uploadsKey, { remove: id } satisfies UploadMeta)
            tr.setMeta(OUTSIDE, true)
            return true
          })
          .insertContentAt(pos, {
            type: "image",
            attrs: { imageId, alt: null },
          })
          .run()
        at = editor.state.selection.to
      } catch (failure) {
        if (!editor.isDestroyed)
          editor.view.dispatch(
            editor.state.tr.setMeta(uploadsKey, {
              remove: id,
            } satisfies UploadMeta)
          )
        setMessage(
          failure instanceof Error && failure.message
            ? failure.message
            : imageRefusal
        )
      } finally {
        if (preview) URL.revokeObjectURL(preview)
        setUploading((n) => n - 1)
      }
    }
  }

  /** The latest props, for the parts made once (the editor's options, its extensions); set after every render. */
  const live = useRef<Live>({
    onChange,
    placeholder,
    maxLength,
    imageSrc,
    onImageUpload,
    upload: () => undefined,
    attrs,
  })

  // The editor's options are made once: useEditor compares them on every render and re-applies any that changed.
  // eslint-disable-next-line react-hooks/refs -- latest-props ref: the options' callbacks read `live` when the editor calls them, never during render
  const [options] = useState<UseEditorOptions>(() => ({
    immediatelyRender: false,
    shouldRerenderOnTransaction: false,
    content: value ?? undefined,
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2] },
        link: {
          openOnClick: false,
          defaultProtocol: "https",
          isAllowedUri: (url, ctx) =>
            ctx.defaultValidate(url) && LINK.test(url),
        },
      }),
      RichImage.configure({
        resolveSrc: (imageId) => live.current.imageSrc?.(imageId),
      }),
      Placeholder.configure({
        placeholder: () => live.current.placeholder ?? "",
      }),
      CharacterCount.configure({
        textCounter: (text) => [...text].length,
      }),
      TypingStop.configure({ limit: () => live.current.maxLength }),
      Files.configure({ live: () => live.current }),
    ],
    editorProps: {
      attributes: () => ({ ...live.current.attrs }),
    },
    onUpdate: ({ editor }) => {
      const doc = editor.getJSON() as RichTextValue
      showing.current = doc
      live.current.onChange(doc)
    },
  }))
  const editor = useEditor({ ...options, editable: !disabled })
  useEffect(() => {
    live.current = {
      onChange,
      placeholder,
      maxLength,
      imageSrc,
      onImageUpload,
      upload: (files, at) => {
        if (editor) void upload(editor, files, at)
      },
      attrs,
    }
  })

  // The field's ARIA (label, hint, error, required, disabled) is the area's: re-read when it changes.
  const attrsKey = JSON.stringify(attrs)
  useEffect(() => {
    if (editor && !editor.isDestroyed) editor.setOptions({})
  }, [editor, attrsKey])

  useEffect(() => {
    if (editor && !editor.isDestroyed && editor.isEditable === disabled)
      editor.setEditable(!disabled, false)
  }, [editor, disabled])

  // A document from outside: shown when it is not the one the editor gave, kept out of the undo history.
  useEffect(() => {
    if (!editor || editor.isDestroyed) return
    if (value === showing.current) return
    showing.current = value
    const next = value ?? EMPTY
    if (JSON.stringify(next) === JSON.stringify(editor.getJSON())) return
    editor
      .chain()
      .command(({ tr }) => {
        tr.setMeta("addToHistory", false)
        tr.setMeta(OUTSIDE, true)
        return true
      })
      .setContent(next, { emitUpdate: false })
      .run()
  }, [editor, value])

  if (!editor)
    return (
      <div
        role="status"
        aria-label="Loading the editor"
        data-slot="rich-text-editor"
        className={FRAME}
      >
        <div className={TOOLBAR}>
          <Skeleton className="h-control-sm w-48" />
        </div>
        <div className="px-3 py-2 text-sm leading-relaxed">
          <Skeleton className="h-[6lh]" />
        </div>
      </div>
    )

  // Focus that stays in the field (toolbar, Link popover) is not a blur of the field.
  const blur = (event: FocusEvent<HTMLDivElement>) => {
    const next = event.relatedTarget
    if (
      next instanceof Element &&
      (event.currentTarget.contains(next) ||
        next.closest('[data-slot="rich-text-link"]'))
    )
      return
    onBlur?.()
  }

  return (
    <div className="flex flex-col gap-[var(--sf-field-gap,calc(var(--spacing)*1.5))]">
      <div
        data-slot="rich-text-editor"
        {...(control["aria-invalid"] ? { "data-invalid": "" } : {})}
        {...(disabled ? { "data-disabled": "" } : {})}
        className={FRAME}
        onBlur={blur}
      >
        <FormattingToolbar
          editor={editor}
          disabled={disabled}
          {...(onImageUpload
            ? { onInsertImage: () => fileRef.current?.click() }
            : {})}
        />
        <EditorContent editor={editor} />
      </div>
      {onImageUpload ? (
        <div className="sr-only">
          <Input
            // The kit Input passes its other props to Base UI's input, the ref with them (as RuleInput does).
            {...({ ref: fileRef } as object)}
            type="file"
            variant="bare"
            accept={imageAccept}
            aria-label="Insert image"
            aria-hidden="true"
            tabIndex={-1}
            disabled={disabled}
            onChange={(event) => {
              const files = [...(event.currentTarget.files ?? [])]
              event.currentTarget.value = ""
              editor.commands.focus()
              void upload(editor, files, editor.state.selection.from)
            }}
          />
        </div>
      ) : null}
      {message ? (
        <Alert tone="danger" size="compact">
          {message}
        </Alert>
      ) : null}
      <div role="status" className="sr-only">
        {uploading > 0 ? "Uploading the image" : ""}
      </div>
      {name ? (
        <input
          type="hidden"
          name={name}
          value={value ? JSON.stringify(value) : ""}
        />
      ) : null}
    </div>
  )
}

/**
 * The toolbar of RR-14, made once the editor exists (`useEditorState` watches the editor it is first given). Each
 * command runs on the editor and puts the caret back in the text.
 */
function FormattingToolbar({
  editor,
  disabled,
  onInsertImage,
}: {
  editor: Editor
  disabled: boolean
  /** Opens the file picker; without it there is no Insert image button. */
  onInsertImage?: () => void
}) {
  const [linkOpen, setLinkOpen] = useState(false)
  const [href, setHref] = useState("")
  const [linkError, setLinkError] = useState<string | undefined>(undefined)
  const state = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      underline: e.isActive("underline"),
      strike: e.isActive("strike"),
      h1: e.isActive("heading", { level: 1 }),
      h2: e.isActive("heading", { level: 2 }),
      bullet: e.isActive("bulletList"),
      ordered: e.isActive("orderedList"),
      quote: e.isActive("blockquote"),
      link: e.isActive("link"),
      undo: e.can().undo(),
      redo: e.can().redo(),
    }),
  })

  /** A toolbar command, then the caret back in the text. */
  const run = (command: (chain: ChainedCommands) => ChainedCommands) =>
    command(editor.chain().focus()).run()

  const openLink = (next: boolean) => {
    if (next) {
      const current: unknown = editor.getAttributes("link").href
      setHref(typeof current === "string" ? current : "")
      setLinkError(undefined)
    }
    setLinkOpen(next)
  }
  const applyLink = () => {
    const url = normalizeRule("url", href)
    if (!url) {
      removeLink()
      return
    }
    if (!LINK.test(url)) {
      setLinkError(LINK_REFUSAL)
      return
    }
    setLinkOpen(false)
    if (editor.state.selection.empty && !editor.isActive("link"))
      run((c) =>
        c
          .insertContent({
            type: "text",
            text: url,
            marks: [{ type: "link", attrs: { href: url } }],
          })
          .unsetMark("link")
      )
    else run((c) => c.extendMarkRange("link").setLink({ href: url }))
  }
  const removeLink = () => {
    setLinkOpen(false)
    run((c) => c.extendMarkRange("link").unsetLink())
  }

  return (
    <Toolbar.Root
      aria-label="Formatting"
      disabled={disabled}
      className={TOOLBAR}
    >
      <ToolButton
        label="Bold"
        icon={<Bold aria-hidden />}
        pressed={state.bold}
        onClick={() => run((c) => c.toggleBold())}
      />
      <ToolButton
        label="Italic"
        icon={<Italic aria-hidden />}
        pressed={state.italic}
        onClick={() => run((c) => c.toggleItalic())}
      />
      <ToolButton
        label="Underline"
        icon={<Underline aria-hidden />}
        pressed={state.underline}
        onClick={() => run((c) => c.toggleUnderline())}
      />
      <ToolButton
        label="Strikethrough"
        icon={<Strikethrough aria-hidden />}
        pressed={state.strike}
        onClick={() => run((c) => c.toggleStrike())}
      />
      <Toolbar.Separator className={SEPARATOR} />
      <ToolButton
        label="Heading 1"
        icon={<Heading1 aria-hidden />}
        pressed={state.h1}
        onClick={() => run((c) => c.toggleHeading({ level: 1 }))}
      />
      <ToolButton
        label="Heading 2"
        icon={<Heading2 aria-hidden />}
        pressed={state.h2}
        onClick={() => run((c) => c.toggleHeading({ level: 2 }))}
      />
      <Toolbar.Separator className={SEPARATOR} />
      <ToolButton
        label="Bulleted list"
        icon={<List aria-hidden />}
        pressed={state.bullet}
        onClick={() => run((c) => c.toggleBulletList())}
      />
      <ToolButton
        label="Numbered list"
        icon={<ListOrdered aria-hidden />}
        pressed={state.ordered}
        onClick={() => run((c) => c.toggleOrderedList())}
      />
      <ToolButton
        label="Quote"
        icon={<Quote aria-hidden />}
        pressed={state.quote}
        onClick={() => run((c) => c.toggleBlockquote())}
      />
      <Toolbar.Separator className={SEPARATOR} />
      <Popover
        label="Link"
        open={linkOpen}
        onOpenChange={openLink}
        trigger={<ToolButton label="Link" icon={<Link2 aria-hidden />} />}
      >
        <div data-slot="rich-text-link" className="flex flex-col gap-3">
          <RuleInput
            rule="url"
            label="Link address"
            value={href}
            onValueChange={(next) => {
              setHref(next)
              setLinkError(undefined)
            }}
            {...(linkError ? { error: linkError } : {})}
            onKeyDown={(event) => {
              if (event.key !== "Enter") return
              event.preventDefault()
              applyLink()
            }}
          />
          <div className="flex justify-end gap-2">
            <Button
              variant="ghost"
              size="sm"
              disabled={!state.link}
              onClick={removeLink}
            >
              Remove
            </Button>
            <Button size="sm" onClick={applyLink}>
              Apply
            </Button>
          </div>
        </div>
      </Popover>
      {onInsertImage ? (
        <ToolButton
          label="Insert image"
          icon={<ImagePlus aria-hidden />}
          onClick={onInsertImage}
        />
      ) : null}
      <Toolbar.Separator className={SEPARATOR} />
      <ToolButton
        label="Undo"
        icon={<Undo2 aria-hidden />}
        disabled={!state.undo}
        onClick={() => run((c) => c.undo())}
      />
      <ToolButton
        label="Redo"
        icon={<Redo2 aria-hidden />}
        disabled={!state.redo}
        onClick={() => run((c) => c.redo())}
      />
    </Toolbar.Root>
  )
}
