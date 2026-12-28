## What

A file selector with a drag-and-drop zone (or a compact one-document slot). It validates type, size and count, lists the files with progress, errors, previews and a Remove button, and hands accepted files to the caller.

## Capabilities

- Picker and drop, MIME and extension filters, size and count limits, phone camera capture.
- Progress, retry, preview and remove rows, driven by the caller.

## Use it when / do not use it when

- Use it for documents and photos where the app uploads the files itself.
- Do not use it for bulk or resumable transfers, or when the file is read as text (a plain input suffices).

## Limitations

- It does not upload, read, resize or generate previews: the caller supplies `previewUrl`.
- A change in `items` does not clear the inline rejection list; the next selection replaces it.
- Dropping onto a disabled zone does nothing.
- The type check is a UX check only: it trusts the file name and the MIME type the browser reports, both user-controlled. An extension token must not conflict with a non-empty MIME type, and `image/*` does not admit `image/svg+xml` unless it is listed. The server must sniff the content.

## Changelog

- 1.0.2 (2026-12-24)
