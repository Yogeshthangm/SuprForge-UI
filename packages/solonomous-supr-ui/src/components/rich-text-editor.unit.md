## What

`RichTextEditor`: a labelled form field whose value is a document, edited with Tiptap 3 (3.34.0, MIT). A formatting toolbar (`role="toolbar"`, "Formatting") sits over the editable area (`role="textbox"`, multi-line). It covers headings 1 and 2, bold, italic, underline, strikethrough, bulleted and numbered lists, quotes, links, undo and redo. With an upload function, it also takes images by Insert image, paste or drop. Its value is the editor's JSON, which `RichTextView` draws.

## Capabilities

- A labelled, described, required and invalid-aware rich text field that a TanStack Form field drives like any other control (`value`, `onChange`, `onBlur`, `error`).
- Formatting by toolbar and by keyboard, links with a checked address, undo and redo.
- Image upload by picker, paste and drop through the caller's `onImageUpload`, with a preview while it uploads and the caller's own refusal message.
- A typing stop (`maxLength`) that never changes what was written.
- Server rendering with a loading placeholder, and no editor code for a screen that only reads (that is `RichTextView`).

## Use it when / do not use it when

- Use it for a long text a person formats: a daily work report, a note, a description with headings and lists.
- Use `RichTextView` to show the document it gives; do not render the editor disabled just to read.
- Do not use it for a one-line value or a plain note: that is the kit `Input` or `Textarea`.
- Do not use it for HTML or Markdown: its value is the document JSON only.

## Limitations

- It does not check the document against a schema. The application parses and stores the strict form (`RichTextDocSchema` of the contracts package), which also sets the node, depth and image limits.
- Copying an image and pasting it within the editor loses it, because the image node parses no `<img>` (RR-16). Dragging it moves it.
- Uploaded images have no description (`alt` is null). The editor has no control to add one.
- `maxLength` counts an image, a line break and a rule as one character each (the extension's text count), so the stop is slightly stricter than a text-only count. `maxLength`, the placeholder and `imageSrc` are read through the latest props, but an image already drawn keeps its address until its node changes.
- The type check trusts the file's name and the MIME type the browser reports; the caller's upload must check the bytes (the application's does).
- No tables, colours, font sizes, alignment, mentions or attachments other than images.

## Changelog

- 1.1.0 (2026-12-28)
