## What

Conversation container: a named log of chat turns that announces each finished assistant or tool message once. It renders every message, or only the rows near the viewport for long conversations.

## Capabilities

- Windowing starts above `windowThreshold` messages (default 50); `data-windowed` shows the state.
- `getAnnouncement` supplies the text to announce for a row outside the window.
- `estimateMessageHeight`, `overscan`, `gap` and `followOutput`.

## Use it when / do not use it when

- Use it for any conversation made of `ChatMessage` turns.
- Use the windowed mode for long conversations, and keep the objects of finished messages stable.
- A single standalone `ChatMessage` does not need it.

## Limitations

- The module imports the optional peer dependency `@tanstack/react-virtual`, also in children mode.
- In windowed mode the log is the scroll container and needs a height from `className`. In children mode it is not focusable and does not scroll by itself.
- Without `getAnnouncement`, a message outside the window is announced as "new message".
- If the last known message disappears from `messages`, the list counts as another conversation and nothing is announced.
- The tests run in jsdom (relative measurements, no layout); `chat-transcript.test.tsx` runs axe on the static and the windowed transcript.

## Changelog

- 1.0.0 (2026-12-02)
