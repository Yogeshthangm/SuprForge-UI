## What

A status pill: the pack badge with a tone and a label, and an optional map from HRMS status words to tones.

## Capabilities

- `tone`, `status`, `label`, `size` and `className`; `statusTone` exported on its own.
- Any of the pack's badge tones.

## Use it when / do not use it when

- Use it for the state of a record, with an explicit tone and label, or with `status` for the HRMS words.
- Do not use it for categories or counts. Use `ui-component:badge`.

## Limitations

- The table holds HRMS words only (attendance, leave, payment and employment states). Other words are neutral.
- Without a label the raw status word is shown as it is, for example `on_leave`.
- Soft look only; the badge's other variants are not exposed.
- With neither `label` nor `status` it renders an empty pill.
- Imported by the SuprWorks HRMS app only, with `tone` and `label`; no app passes `status` (commit 6162aeb).

## Changelog

- 1.1.0 (2026-12-05)
