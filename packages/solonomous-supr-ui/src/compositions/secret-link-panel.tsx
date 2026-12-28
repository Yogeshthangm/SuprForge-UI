"use client"

import { Copy, KeyRound } from "lucide-react"
import { useRef, type ReactNode } from "react"

import { Button } from "../components/button"
import { toast } from "../components/toaster"
import { cn } from "../lib/cn"

/**
 * SecretLinkPanel: a link shown once for someone to pass on (a single-use password link), with Copy and a fallback when
 * the clipboard is blocked. Ported from the old HRMS component: the "works once, shows only now" wording, the link as
 * selectable code, Copy with a "Select the link and copy it" fallback, the expiry, and a `notice` slot so a demo can say
 * plainly that its link does nothing. Copy feedback uses the pack `toast` (mount `<Toaster />` once per app).
 * With `username` (owner 2026-12-12), the panel shows it above the link and Copy puts both on the clipboard, so the
 * person passing it on sends one thing.
 */
export interface SecretLinkPanelProps {
  title: string
  url: string
  /** ISO timestamp. */
  expiresAt: string
  /** Who receives it, e.g. "Send this link to Meera yourself." */
  instruction: ReactNode
  /** A line above everything else, e.g. the demo label. */
  notice?: ReactNode
  /** The account the link is for (a sign-in email): shown above the link and copied with it. */
  username?: string
  className?: string
}

export function SecretLinkPanel({
  title,
  url,
  expiresAt,
  instruction,
  notice,
  username,
  className,
}: SecretLinkPanelProps) {
  const copyRef = useRef<HTMLDivElement>(null)
  const expires = new Date(expiresAt).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  })
  const text = username ? `Username: ${username}\nPassword link: ${url}` : url

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      toast.success(username ? "Username and link copied" : "Link copied")
    } catch {
      // Clipboard blocked (permissions, an http origin): select the text so the person can copy it.
      const el = copyRef.current
      if (el) {
        const range = document.createRange()
        range.selectNodeContents(el)
        const sel = window.getSelection()
        sel?.removeAllRanges()
        sel?.addRange(range)
      }
      toast.error(
        username
          ? "Select the username and link and copy them"
          : "Select the link and copy it"
      )
    }
  }

  return (
    <section
      aria-label={title}
      data-secret-link
      className={cn(
        "rounded-surface bg-surface flex flex-col gap-3 border border-border p-5",
        className
      )}
    >
      {notice ? (
        <p className="rounded-control bg-accent-soft text-accent-text px-3 py-2 text-[13px] font-medium">
          {notice}
        </p>
      ) : null}
      <div className="flex items-center gap-2">
        <KeyRound className="size-5 text-accent" aria-hidden />
        <h2 className="text-fg text-[15px] font-semibold">{title}</h2>
      </div>
      <p className="text-fg-muted text-[13px]">
        {instruction} It works once, expires on {expires}, and is shown only
        now.
      </p>
      <div
        ref={copyRef}
        className="rounded-control bg-surface-2 text-fg flex flex-col gap-1 px-3 py-2 font-mono text-xs break-all"
      >
        {username ? <span>Username: {username}</span> : null}
        <code>{url}</code>
      </div>
      <div>
        <Button
          type="button"
          variant="outline"
          size="md"
          onClick={() => void copy()}
        >
          <Copy className="size-4" aria-hidden />
          {username ? "Copy username and link" : "Copy link"}
        </Button>
      </div>
    </section>
  )
}
