"use client"
import { useState } from "react"
import {
  RichTextEditor,
  type RichTextNode,
  type RichTextValue,
} from "@solonomous/solonomous-supr-ui"

import { PEOPLE, Row, Stack } from "../../demo"

/** Demo data: a daily work report as the editor writes it (plan 2026-12-14-rich-report-and-fun-attendance). */
const text = (
  t: string,
  ...marks: NonNullable<RichTextNode["marks"]>
): RichTextNode =>
  marks.length ? { type: "text", text: t, marks } : { type: "text", text: t }
const p = (...content: RichTextNode[]): RichTextNode => ({
  type: "paragraph",
  content,
})
const item = (t: string): RichTextNode => ({
  type: "listItem",
  content: [p(text(t))],
})

const SAVED: RichTextValue = {
  type: "doc",
  content: [
    { type: "heading", attrs: { level: 1 }, content: [text("Sprint review")] },
    p(
      text("Fixed the "),
      text("leave export", { type: "bold" }),
      text(" with "),
      text(PEOPLE[2].name, { type: "italic" }),
      text(".")
    ),
    {
      type: "bulletList",
      content: [item("Two reviews"), item("Release notes")],
    },
  ],
}

/** The characters of a document's text, in code points (the caller's count line; the editor only stops typing). */
function countOf(node: RichTextNode | RichTextValue | null): number {
  if (!node) return 0
  const own = "text" in node && node.text ? [...node.text].length : 0
  return (node.content ?? []).reduce((n, child) => n + countOf(child), own)
}

/**
 * Demo upload: nothing is sent. The file stays in the page under a demo id, which `imageSrc` turns back into the
 * file's local address; `fail` rejects as a server would.
 */
const DEMO_IMAGES = new Map<string, string>()
const demoImageSrc = (id: string) => DEMO_IMAGES.get(id) ?? null
const demoUpload = (fail: boolean) => async (file: File) => {
  await new Promise((done) => setTimeout(done, 800))
  if (fail) throw new Error("Demo: the upload failed. Nothing was sent.")
  const imageId = `WRI-${DEMO_IMAGES.size + 1}`
  DEMO_IMAGES.set(imageId, URL.createObjectURL(file))
  return { imageId }
}

function Demo({
  start = null,
  maxLength,
  count = false,
  fail = false,
  ...props
}: {
  start?: RichTextValue | null
  maxLength?: number
  count?: boolean
  fail?: boolean
  label: string
  hint?: string
  error?: string
  required?: boolean
  disabled?: boolean
  placeholder?: string
  images?: boolean
}) {
  const [value, setValue] = useState<RichTextValue | null>(start)
  const { images, ...field } = props
  return (
    <div className="flex flex-col gap-1">
      <RichTextEditor
        {...field}
        value={value}
        onChange={setValue}
        {...(maxLength ? { maxLength } : {})}
        {...(images
          ? {
              onImageUpload: demoUpload(fail),
              imageSrc: demoImageSrc,
              imageMaxBytes: 5 * 1024 * 1024,
              imageRefusal: "Use a PNG or JPEG image up to 5 MB.",
            }
          : {})}
      />
      {count && maxLength ? (
        <p className="text-fg-muted text-xs">
          {countOf(value).toLocaleString("en-IN")} of{" "}
          {maxLength.toLocaleString("en-IN")} characters
        </p>
      ) : null}
    </div>
  )
}

export function Preview() {
  return <Demo label="Daily work report" start={SAVED} />
}

export function Variants() {
  return (
    <Stack>
      <Row
        label="Empty, with a placeholder, images and the caller's count line (demo: nothing is sent)"
        col
      >
        <Demo
          label="Daily work report"
          hint="What did you work on today?"
          placeholder="Start writing"
          maxLength={400}
          count
          images
        />
      </Row>
      <Row label="With a document" col>
        <Demo label="Daily work report" start={SAVED} />
      </Row>
      <Row label="Required, with an error" col>
        <Demo
          label="Daily work report"
          required
          error="Write at least 10 characters"
        />
      </Row>
      <Row label="An upload that fails (demo)" col>
        <Demo label="Report with a picture" images fail />
      </Row>
      <Row label="Disabled" col>
        <Demo label="Submitted report" start={SAVED} disabled />
      </Row>
    </Stack>
  )
}
