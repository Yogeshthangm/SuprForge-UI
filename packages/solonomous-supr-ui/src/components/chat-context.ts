"use client"
import { createContext, type RefObject } from "react"

// Shared by `ai.tsx` (ChatMessage) and `chat-transcript.tsx` (ChatTranscript): the chat roles and the transcript
// contexts. No virtualizer here, so a ChatMessage-only consumer never pulls the windowed transcript.

export type ChatRole = "user" | "assistant" | "tool"

export const defaultSpeaker = (role: ChatRole) =>
  role === "user" ? "You" : role === "tool" ? "Tool" : "Assistant"

export interface TranscriptContext {
  announce: (text: string) => void
  ready: RefObject<boolean>
  /** Windowed transcripts announce from their data: their rows mount and unmount while scrolling, so rows never announce. */
  managed: boolean
}
export const TranscriptCtx = createContext<TranscriptContext | null>(null)

/** Position of a windowed row in the whole conversation (aria-posinset / aria-setsize on the ChatMessage article). */
export const RowCtx = createContext<{ index: number; count: number } | null>(
  null
)
