"use client"

import { Mail, Phone } from "lucide-react"
import { useId, useState, type JSX, type ReactNode } from "react"

import { Avatar } from "../components/avatar"
import { cardClass } from "../components/card"
import { Input } from "../components/input"
import { cn } from "../lib/cn"
import { ItemList, ListRow } from "./list-row"

/*
 * DirectoryList: people in named sections with one search box, each with a call and a mail link. From SuprOS
 * (erp-shared/directory-list).
 */

export type DirectoryPerson = {
  id: string
  name: string
  role?: ReactNode
  detail?: ReactNode
  phone?: string
  email?: string
  badge?: ReactNode
  actions?: ReactNode
}
export type DirectorySection = {
  key: string
  label: string
  people: readonly DirectoryPerson[]
  action?: ReactNode
  empty?: ReactNode
}

/** The number a phone link dials: digits only, with a leading `+` kept ("+91 98400 12345" → "+919840012345"). */
const dialled = (phone: string) =>
  `${phone.trim().startsWith("+") ? "+" : ""}${phone.replace(/\D/g, "")}`

const fold = (s: string) => s.normalize("NFKC").toLowerCase()

const LINK =
  "inline-flex h-9 items-center gap-1.5 rounded-control px-3 text-sm text-fg hover:bg-surface-2 outline-none focus-visible:ring-2 focus-visible:ring-ring"

function PersonRow({ person }: { person: DirectoryPerson }) {
  const links =
    person.phone || person.email || person.actions ? (
      <div className="flex flex-wrap items-center gap-1">
        {person.phone ? (
          <a href={`tel:${dialled(person.phone)}`} className={LINK}>
            <Phone aria-hidden className="size-4" />
            <span className="tabular-nums">{person.phone}</span>
          </a>
        ) : null}
        {person.email ? (
          <a href={`mailto:${person.email}`} className={LINK}>
            <Mail aria-hidden className="size-4" />
            <span className="break-all">{person.email}</span>
          </a>
        ) : null}
        {person.actions}
      </div>
    ) : undefined
  const meta =
    person.role || person.detail ? (
      <span className="flex flex-col">
        {person.role ? (
          <span className="text-fg text-sm">{person.role}</span>
        ) : null}
        {person.detail ? <span>{person.detail}</span> : null}
      </span>
    ) : undefined
  return (
    <ListRow
      leading={<Avatar name={person.name} size="lg" decorative />}
      title={person.name}
      meta={meta}
      badges={person.badge}
      trailing={links}
    />
  )
}

function PeopleSection({ section }: { section: DirectorySection }) {
  const headingId = useId()
  return (
    <section aria-labelledby={headingId} className={cn(cardClass(), "py-2")}>
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-1">
        <h2 id={headingId} className="text-fg text-base font-semibold">
          {section.label}{" "}
          <span className="text-fg-muted text-sm font-normal tabular-nums">
            ({section.people.length})
          </span>
        </h2>
        {section.action}
      </div>
      {section.people.length === 0 ? (
        <p className="text-fg-muted px-4 py-3 text-sm">
          {section.empty ?? "No one here yet."}
        </p>
      ) : (
        <ItemList aria-label={section.label}>
          {section.people.map((person) => (
            <PersonRow key={person.id} person={person} />
          ))}
        </ItemList>
      )}
    </section>
  )
}

/** People in named sections with one search box over every name. A phone is a `tel:` link: its text is the
 *  number as given, and its `href` is `tel:` + the number with every character but digits and a leading `+`
 *  removed ("+91 98400 12345" → `tel:+919840012345`). An email is a `mailto:` link.
 *  A section with no match is hidden while searching; a section with no person shows its `empty` text.
 *  `searchLabel` names the search box; its default is "Search people". */
export function DirectoryList(props: {
  sections: readonly DirectorySection[]
  label: string
  searchLabel?: string
}): JSX.Element {
  const { sections, label, searchLabel = "Search people" } = props
  const [query, setQuery] = useState("")
  const needle = fold(query.trim())
  const shown = needle
    ? sections
        .map((s) => ({
          ...s,
          people: s.people.filter((p) => fold(p.name).includes(needle)),
        }))
        .filter((s) => s.people.length > 0)
    : sections
  return (
    <div role="group" aria-label={label} className="flex flex-col gap-4">
      <div className="max-w-sm">
        <Input
          type="search"
          label={searchLabel}
          maxLength={120}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {/* Always in the page and never hidden, so a screen reader announces the text when a search finds no
            one; empty, it takes no space. */}
        <p
          role="status"
          aria-live="polite"
          className="text-fg-muted text-sm not-empty:mt-3"
        >
          {needle && shown.length === 0 ? "No one matches the search." : null}
        </p>
      </div>
      {shown.map((section) => (
        <PeopleSection key={section.key} section={section} />
      ))}
    </div>
  )
}
