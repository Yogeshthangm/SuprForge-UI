## What

`RichTextView`: a formatted text drawn from its document (the JSON of the kit `RichTextEditor`, Tiptap 3 and ProseMirror) as React elements: paragraphs, headings, bulleted and numbered lists, quotes, code blocks, rules, line breaks, bold, italic, underline, strikethrough, inline code, links and images. It never parses or injects HTML.

## Capabilities

- Draws every node and mark of the report document (plan Appendix 1) in document order, with the headings moved down by `headingOffset` so they sit under the page's or the dialog's own heading.
- Images by id through the caller's `imageSrc`, lazily loaded.
- A named group (`aria-label`) when a screen shows several documents.
- Safe with any JSON: unknown nodes, unknown marks, unsafe links and malformed values.

## Use it when / do not use it when

- Use it to show a document written with the kit `RichTextEditor`, such as a daily work report in a reader dialog.
- Use it on a server component: it needs no client code.
- Do not use it to edit: that is `RichTextEditor`.
- Do not pass HTML or Markdown: it draws only the document JSON. A plain text with no document is shown by the caller as text.

## Limitations

- It does not check the document against a schema: the application parses and stores the strict form (`RichTextDocSchema` of the contracts package) and the view draws whatever it is given, safely.
- No tables, colours, font sizes, alignment, mentions or attachments other than images (the report document has none).
- An image needs an address from `imageSrc`; the view does not load, size or cache images itself.

## Changelog

- 1.0.0 (2026-12-14)
