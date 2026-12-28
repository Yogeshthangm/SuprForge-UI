"use client"

import { FileText } from "lucide-react"
import { useId, type JSX, type ReactNode } from "react"

import { Badge } from "../components/badge"
import { cardClass } from "../components/card"
import { Collapsible } from "../components/collapsible"
import { cn } from "../lib/cn"
import { ItemList, ListRow } from "./list-row"

/*
 * DocumentList: files in named groups. A file shows its latest revision, and the revisions before it are folded beneath
 * it. From SuprOS (erp-shared/document-list), without its own storage: the caller passes links as `actions`.
 */

export type DocumentItem = {
  id: string
  name: string
  meta?: ReactNode
  revision?: number
  older?: readonly DocumentItem[]
  /** Marks beside the name, such as a storage or a sync Badge. */
  badges?: ReactNode
  /** What the row offers: open, download, replace. */
  actions?: ReactNode
}
export type DocumentGroup = {
  key: string
  label: string
  items: readonly DocumentItem[]
  empty?: ReactNode
  action?: ReactNode
}

/** Newest first: by revision, highest first; an item with no revision keeps its place after the numbered ones. */
const newestFirst = (items: readonly DocumentItem[]) =>
  [...items].sort((a, b) => (b.revision ?? 0) - (a.revision ?? 0))

/** One file. Its earlier revisions sit in a disclosure inside the same row, under its name and details. */
function DocumentRow({ item }: { item: DocumentItem }) {
  const older = item.older ? newestFirst(item.older) : []
  const earlier =
    older.length > 0 ? (
      <Collapsible
        title={`${older.length} earlier revision${older.length === 1 ? "" : "s"}`}
      >
        <ItemList aria-label={`Earlier revisions of ${item.name}`}>
          {older.map((o) => (
            <DocumentRow key={o.id} item={o} />
          ))}
        </ItemList>
      </Collapsible>
    ) : null
  return (
    <ListRow
      leading={
        <span
          aria-hidden="true"
          className="rounded-control bg-surface-2 text-fg-muted flex size-9 items-center justify-center"
        >
          <FileText className="size-5" />
        </span>
      }
      title={item.name}
      meta={
        item.meta || earlier ? (
          <>
            {item.meta}
            {earlier}
          </>
        ) : undefined
      }
      badges={
        <>
          {item.revision !== undefined && item.revision >= 2 ? (
            <Badge tone="neutral">Rev {item.revision}</Badge>
          ) : null}
          {item.badges}
        </>
      }
      trailing={
        item.actions ? (
          <div className="flex flex-wrap items-center gap-1">
            {item.actions}
          </div>
        ) : undefined
      }
    />
  )
}

function DocumentSection({ group }: { group: DocumentGroup }) {
  const headingId = useId()
  return (
    <section aria-labelledby={headingId} className={cn(cardClass(), "py-2")}>
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-1">
        <h2 id={headingId} className="text-fg text-base font-semibold">
          {group.label}{" "}
          <span className="text-fg-muted text-sm font-normal tabular-nums">
            ({group.items.length})
          </span>
        </h2>
        {group.action}
      </div>
      {group.items.length === 0 ? (
        <p className="text-fg-muted px-4 py-3 text-sm">
          {group.empty ?? "Nothing here yet."}
        </p>
      ) : (
        <ItemList aria-label={group.label}>
          {group.items.map((item) => (
            <DocumentRow key={item.id} item={item} />
          ))}
        </ItemList>
      )}
    </section>
  )
}

/** Files in named groups. A file at revision 2 or above shows "Rev <n>", and its earlier revisions sit in a
 *  disclosure under it, newest first. A group with no file shows its `empty` text. `label` names the list. */
export function DocumentList(props: {
  groups: readonly DocumentGroup[]
  label: string
}): JSX.Element {
  const { groups, label } = props
  return (
    <div role="group" aria-label={label} className="flex flex-col gap-4">
      {groups.map((group) => (
        <DocumentSection key={group.key} group={group} />
      ))}
    </div>
  )
}
