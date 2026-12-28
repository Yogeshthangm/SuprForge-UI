## What

Prompt composer with autosizing textarea, attachments and context chips, plus the parts around it: chat message, tool result card, agent run card, approval bar, prompt chips and a floating toolbar.

## Capabilities

- Multiline or single-line composer, with Stop while `busy` when `onStop` is given.
- Attachments by button or drop, and removable context chips.
- Surface materials on the composer, `AgentRunCard` and `FloatingToolbar`.
- Tool status as text and icon (Running, Done, Failed) and step status including Waiting, read out through hidden text.
- `PromptContextChip` (with a `badge` slot, for example a Demo marker), `PromptFileChip` and `PromptStopButton` for the dock slots.

## Use it when / do not use it when

- Use it for a prompt box and for the turns, tool results, agent steps and approvals of an assistant screen.
- Put messages inside `ui-component:chat-transcript` when a conversation must be a named log with one announcer.
- For the docked prompt of a page, combine it with `ui-composition:prompt-dock` and `ui-composition:prompt-glow`.
- Do not use it as the source of truth for a run: it calls no model or service, and the caller must label demo output.

## Limitations

- `suprworks`, `webally` and `aio2` in the source are SuprForge theme and design-source names, not client names (CR-11).
- Submitting needs text: attachments alone are not submitted.
- There is no limit on the type, size or number of attached files.
- While `disabled`, the attach button and the chips' remove buttons still work.
- Some labels are fixed English: Message, Attach files, Send, Stop generating, Approve, Reject, Details and the status words.
- `PromptContextChip` writes a literal `backdrop-blur`, which the material kill switch does not turn off.
- The Stop and Reject buttons pass a background class that conflicts with their variant's own. `cn` does not merge classes, and no test reads the computed colour.
- No component test renders `ToolResultCard`, `AgentRunCard` or `ApprovalBar`. The axe checks cover the composer with its dock slots and chips, not `ChatMessage` or the toolbar.

## Changelog

- 1.0.0 (2026-12-02)
