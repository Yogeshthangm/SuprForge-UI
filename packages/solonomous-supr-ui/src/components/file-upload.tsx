"use client"

import { useId, useRef, useState, type DragEvent, type ReactNode } from "react"

import { cn } from "../lib/cn"
import { Button } from "./button"
import { Progress } from "./progress"

export interface UploadItem {
  id: string
  name: string
  size: number
  status: "uploading" | "done" | "error"
  /** 0 to 100, while uploading. Without it the bar is indeterminate. */
  progress?: number
  error?: string
  previewUrl?: string
}

export type UploadRejectionReason = "type" | "size" | "count"

export interface UploadRejection {
  file: File
  reason: UploadRejectionReason
}

export interface FileUploadProps {
  label: string
  description?: ReactNode
  /** Same syntax as the input attribute: MIME types, `image/*`, `.pdf`. */
  accept?: string
  maxSizeBytes?: number
  maxFiles?: number
  multiple?: boolean
  /** Opens the phone camera (`user` front, `environment` back). */
  capture?: "user" | "environment"
  /** `dropzone` (default) or `slot`, a compact one-document row. */
  variant?: "dropzone" | "slot"
  items?: UploadItem[]
  onFilesAccepted: (files: File[]) => void
  onFilesRejected?: (rejections: UploadRejection[]) => void
  onRemove?: (id: string) => void
  onRetry?: (id: string) => void
  disabled?: boolean
  className?: string
}

/** Human size: "512 B", "1.5 KB", "5 MB". */
export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  const units = ["KB", "MB", "GB"]
  let value = bytes / 1024
  let i = 0
  while (value >= 1024 && i < units.length - 1) {
    value /= 1024
    i++
  }
  const text = value >= 10 || Number.isInteger(value) ? Math.round(value) : value.toFixed(1)
  return `${text} ${units[i]}`
}

/**
 * A UX check only: it trusts the name and the MIME type the browser reports, both of which the user controls. The server
 * must sniff the content. An extension token needs a non-conflicting MIME type; `image/*` does not admit SVG (it can
 * carry script) unless `image/svg+xml` or `.svg` is listed.
 */
function matchesAccept(file: File, accept: string | undefined): boolean {
  if (!accept) return true
  const tokens = accept
    .split(",")
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean)
  if (tokens.length === 0) return true
  const name = file.name.toLowerCase()
  const type = file.type.toLowerCase()
  const svgListed = tokens.some((t) => t === "image/svg+xml" || t === ".svg")
  return tokens.some((t) => {
    if (t.startsWith(".")) {
      if (!name.endsWith(t)) return false
      if (!type) return true
      // The type must agree with the extension.
      const known = EXT_MIME[t]
      if (known) return type === known || (t === ".csv" && CSV_MIME.has(type))
      const mimeTokens = tokens.filter((x) => !x.startsWith("."))
      return mimeTokens.length === 0 || mimeTokens.some((m) => mimeMatch(type, m))
    }
    if (type === "image/svg+xml" && !svgListed) return false
    return mimeMatch(type, t)
  })
}

function mimeMatch(type: string, token: string): boolean {
  if (token.endsWith("/*")) return type.startsWith(token.slice(0, -1))
  return type === token
}

/** What browsers call a CSV file beside `text/csv`: Windows with Excel installed says it is an Excel file. */
const CSV_MIME: ReadonlySet<string> = new Set([
  "application/vnd.ms-excel",
  "application/csv",
  "text/comma-separated-values",
  "text/plain",
])

const EXT_MIME: Record<string, string> = {
  ".pdf": "application/pdf",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".csv": "text/csv",
  ".txt": "text/plain",
}

function reasonText(r: UploadRejection, maxSizeBytes?: number, maxFiles?: number) {
  if (r.reason === "type") return `${r.file.name} is not an accepted file type`
  if (r.reason === "size")
    return `${r.file.name} is larger than ${formatBytes(maxSizeBytes ?? 0)}`
  return `${r.file.name} was not added: at most ${maxFiles ?? 0} ${maxFiles === 1 ? "file is" : "files are"} allowed`
}

/**
 * Selects and validates files; the caller uploads. Type, size and count are checked before `onFilesAccepted`. The zone is
 * a button (Enter and Space open the native picker) and also takes dropped files. The rows show progress, an error with
 * Retry, an image preview and a Remove button.
 */
export function FileUpload({
  label,
  description,
  accept,
  maxSizeBytes,
  maxFiles,
  multiple = false,
  capture,
  variant = "dropzone",
  items = [],
  onFilesAccepted,
  onFilesRejected,
  onRemove,
  onRetry,
  disabled = false,
  className,
}: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const uid = useId()
  const labelId = `${uid}-label`
  const descId = `${uid}-desc`
  const hintId = `${uid}-hint`
  const zoneId = `${uid}-zone`
  const [dragging, setDragging] = useState(false)
  const [rejections, setRejections] = useState<UploadRejection[]>([])
  const [announce, setAnnounce] = useState("")

  const single = !multiple
  const limit = single ? 1 : maxFiles

  function handle(list: FileList | File[] | null) {
    if (disabled || !list) return
    const files = Array.from(list)
    if (files.length === 0) return
    const accepted: File[] = []
    const rejected: UploadRejection[] = []
    // A single-file box replaces its file, so existing items do not count against it.
    let room = limit === undefined ? Infinity : single ? 1 : Math.max(0, limit - items.length)
    for (const file of files) {
      if (!matchesAccept(file, accept)) rejected.push({ file, reason: "type" })
      else if (maxSizeBytes !== undefined && file.size > maxSizeBytes)
        rejected.push({ file, reason: "size" })
      else if (room <= 0) rejected.push({ file, reason: "count" })
      else {
        accepted.push(file)
        room--
      }
    }
    setRejections(rejected)
    const parts: string[] = []
    if (accepted.length)
      parts.push(`${accepted.length} ${accepted.length === 1 ? "file" : "files"} accepted`)
    if (rejected.length)
      parts.push(`${rejected.length} ${rejected.length === 1 ? "file" : "files"} rejected`)
    const why = rejected.map((r) => reasonText(r, maxSizeBytes, maxFiles))
    setAnnounce([parts.join(", "), ...why].filter(Boolean).join(". "))
    if (accepted.length) onFilesAccepted(accepted)
    if (rejected.length) onFilesRejected?.(rejected)
  }

  function onDrop(e: DragEvent) {
    e.preventDefault()
    setDragging(false)
    handle(e.dataTransfer.files)
  }

  const dragProps = {
    onDragOver: (e: DragEvent) => {
      e.preventDefault()
      if (!disabled) setDragging(true)
    },
    onDragLeave: (e: DragEvent) => {
      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false)
    },
    onDrop,
  }

  const open = () => inputRef.current?.click()

  const hintParts: string[] = []
  if (accept) hintParts.push(accept.split(",").map((t) => t.trim()).join(", "))
  if (maxSizeBytes !== undefined) hintParts.push(`up to ${formatBytes(maxSizeBytes)}`)
  if (maxFiles !== undefined && multiple) hintParts.push(`at most ${maxFiles} files`)

  const zoneClass =
    variant === "slot"
      ? cn(
          "rounded-control text-fg flex w-full items-center justify-between gap-3 border border-dashed px-3 py-2 text-start text-sm",
          dragging ? "border-accent bg-surface-2" : "border-border",
          disabled && "opacity-50"
        )
      : cn(
          "rounded-surface text-fg flex w-full flex-col items-center gap-1 border border-dashed px-6 py-8 text-center text-sm",
          dragging ? "border-accent bg-surface-2" : "border-border",
          disabled && "opacity-50"
        )
  const focus =
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--sf-ring)"

  return (
    <div
      data-slot="file-upload"
      data-variant={variant}
      className={cn("flex w-full flex-col gap-2", className)}
    >
      <span id={labelId} className="text-fg text-sm font-medium">
        {label}
      </span>
      {description ? (
        <p id={descId} className="text-fg-muted text-xs">
          {description}
        </p>
      ) : null}
      <input
        ref={inputRef}
        type="file"
        tabIndex={-1}
        aria-hidden
        className="hidden"
        accept={accept}
        multiple={multiple}
        capture={capture}
        disabled={disabled}
        data-testid="file-upload-input"
        onChange={(e) => {
          handle(e.target.files)
          e.target.value = ""
        }}
      />
      {/* The zone names itself after the label: its name is the label, then every word it shows (WCAG 2.5.3). */}
      <Button
        id={zoneId}
        variant="unstyled"
        disabled={disabled}
        onClick={open}
        aria-labelledby={`${labelId} ${zoneId}`}
        aria-describedby={[description ? descId : "", hintParts.length ? hintId : ""].filter(Boolean).join(" ") || undefined}
        className={cn(zoneClass, focus)}
        data-dragging={dragging || undefined}
        {...dragProps}
      >
        {variant === "slot" ? (
          <>
            <span id={hintId} className="text-fg-muted text-xs">
              {hintParts.join(" · ")}
            </span>
            <span className="text-accent-text font-medium">Upload</span>
          </>
        ) : (
          <>
            <span className="font-medium">
              Drop {multiple ? "files" : "a file"} here or{" "}
              <span className="text-accent-text">browse</span>
            </span>
            {hintParts.length ? (
              <span id={hintId} className="text-fg-muted text-xs">{hintParts.join(" · ")}</span>
            ) : null}
          </>
        )}
      </Button>
      <div role="status" aria-live="polite" className="sr-only">
        {announce}
      </div>
      {rejections.length ? (
        <ul className="text-danger-text flex flex-col gap-1 text-xs" data-slot="file-upload-rejections">
          {rejections.map((r, i) => (
            <li key={`${r.file.name}-${i}`}>{reasonText(r, maxSizeBytes, maxFiles)}</li>
          ))}
        </ul>
      ) : null}
      {items.length ? (
        <ul className="flex flex-col gap-2" aria-label={`${label} files`}>
          {items.map((item) => (
            <li
              key={item.id}
              data-status={item.status}
              className="rounded-control border-border flex flex-col gap-1.5 border p-2 text-sm"
            >
              <div className="flex items-center gap-3">
                {item.previewUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element -- a local object URL preview, not an optimisable asset
                  <img
                    src={item.previewUrl}
                    alt=""
                    className="rounded-control size-10 shrink-0 object-cover"
                  />
                ) : null}
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="text-fg truncate font-medium">{item.name}</span>
                  <span className="text-fg-muted text-xs">
                    {formatBytes(item.size)}
                    {item.status === "done" ? " · Uploaded" : ""}
                  </span>
                </div>
                {item.status === "error" && onRetry ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onRetry(item.id)}
                    aria-label={`Retry ${item.name}`}
                  >
                    Retry
                  </Button>
                ) : null}
                {onRemove ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onRemove(item.id)}
                    aria-label={`Remove ${item.name}`}
                  >
                    Remove
                  </Button>
                ) : null}
              </div>
              {item.status === "uploading" ? (
                <Progress
                  value={item.progress ?? null}
                  aria-label={`Uploading ${item.name}`}
                />
              ) : null}
              {item.status === "error" ? (
                <p role="alert" className="text-danger-text text-xs">
                  {item.error ?? "Upload failed"}
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
