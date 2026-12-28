"use client"
import {
  RichTextView,
  type RichTextNode,
  type RichTextValue,
} from "@solonomous/solonomous-supr-ui"

import { PEOPLE, Row, Stack } from "../../demo"

/** Demo data: a daily work report as the kit editor writes it (plan 2026-12-14-rich-report-and-fun-attendance). */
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

const SHORT: RichTextValue = {
  type: "doc",
  content: [
    { type: "heading", attrs: { level: 1 }, content: [text("Sprint review")] },
    p(
      text("Fixed the "),
      text("leave export", { type: "bold" }),
      text(" and reviewed two pull requests.")
    ),
  ],
}

const FULL: RichTextValue = {
  type: "doc",
  content: [
    {
      type: "heading",
      attrs: { level: 1 },
      content: [text("Sprint review notes")],
    },
    p(
      text("Paired with "),
      text(PEOPLE[2].name, { type: "italic" }),
      text(" on the "),
      text("payslip", { type: "underline" }),
      text(" layout; the "),
      text("old banner", { type: "strike" }),
      text(" is gone."),
      { type: "hardBreak" },
      text("Ran "),
      text("pnpm test", { type: "code" }),
      text(" before the release.")
    ),
    { type: "heading", attrs: { level: 2 }, content: [text("Done")] },
    {
      type: "bulletList",
      content: [item("Leave export fixed"), item("Two reviews")],
    },
    {
      type: "orderedList",
      content: [item("Ship the fix"), item("Tell finance")],
    },
    {
      type: "blockquote",
      content: [p(text("Ship it on Friday."))],
    },
    { type: "codeBlock", content: [text("const days = 22")] },
    { type: "horizontalRule" },
    p(
      text("Ticket: "),
      text("the board", {
        type: "link",
        attrs: { href: "https://example.com/board" },
      })
    ),
    { type: "image", attrs: { imageId: "WRI-1", alt: "Usage chart (demo)" } },
  ],
}

/** Demo data: an inline drawing stands in for an uploaded image (the app's own route serves real ones). */
const CHART =
  "data:image/svg+xml," +
  encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' width='320' height='120' viewBox='0 0 320 120' fill='gray'>" +
      "<rect x='20' y='70' width='40' height='40' rx='4'/>" +
      "<rect x='80' y='50' width='40' height='60' rx='4'/>" +
      "<rect x='140' y='60' width='40' height='50' rx='4'/>" +
      "<rect x='200' y='30' width='40' height='80' rx='4'/>" +
      "<rect x='260' y='15' width='40' height='95' rx='4'/>" +
      "</svg>"
  )
const imageSrc = (id: string) => (id === "WRI-1" ? CHART : null)

export function Preview() {
  return <RichTextView value={SHORT} />
}

export function Variants() {
  return (
    <Stack>
      <Row label="Every block and mark (headings two levels down: h3, h4)" col>
        <RichTextView
          value={FULL}
          imageSrc={imageSrc}
          aria-label={`Daily work report of ${PEOPLE[1].name} (demo data)`}
        />
      </Row>
      <Row label="headingOffset 0 (level 1 is an h1)" col>
        <RichTextView value={SHORT} headingOffset={0} />
      </Row>
      <Row label="No imageSrc: the image is not drawn" col>
        <RichTextView
          value={{
            type: "doc",
            content: [
              p(text("A report with an image the reader cannot load.")),
              { type: "image", attrs: { imageId: "WRI-1" } },
            ],
          }}
        />
      </Row>
      <Row
        label="A link that is not http, https or mailto is drawn as its text"
        col
      >
        <RichTextView
          value={{
            type: "doc",
            content: [
              p(
                text("click me", {
                  type: "link",
                  attrs: { href: "ftp://files.example.com/report" },
                })
              ),
            ],
          }}
        />
      </Row>
    </Stack>
  )
}
