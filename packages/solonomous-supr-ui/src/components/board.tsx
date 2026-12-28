"use client"

import {
  DndContext,
  DragOverlay,
  useDraggable,
  type CollisionDetection,
  type DragStartEvent,
} from "@dnd-kit/core"
import { GripVertical } from "lucide-react"
import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from "react"
import { createPortal } from "react-dom"

import { cn } from "../lib/cn"
import { Badge, type BadgeTone } from "./badge"
import { IconButton } from "./button"
import { Card } from "./card"
import {
  QUIET_DND,
  useDragSensors,
  wasKept,
  type ChangeAnswer,
} from "./drag-shared"

export interface BoardColumn<T> {
  id: string
  title: ReactNode
  /** The column's name as text, for screen readers. Default: `title` when it is a string, else `id`. */
  label?: string
  items: T[]
  /** How many items the column has in all, when `items` is only a part of them. */
  total?: number
  /** Tone of the count beside the title. */
  tone?: BadgeTone
  /** A closed column: no card is dropped into it or picked up from it. */
  disabled?: boolean
}

export interface BoardMove {
  itemId: string
  fromColumnId: string
  toColumnId: string
  /** The card's index in the target column after the move. */
  toIndex: number
}

export interface BoardLabels {
  /** Name of a card's drag handle. */
  handle: (item: string) => string
  /** How to move a card with the keyboard; describes every handle. */
  instructions: string
  pickedUp: (
    item: string,
    column: string,
    position: number,
    count: number
  ) => string
  movedTo: (
    item: string,
    column: string,
    position: number,
    count: number
  ) => string
  dropped: (
    item: string,
    column: string,
    position: number,
    count: number
  ) => string
  cancelled: (item: string) => string
  /** Said when `onMove` refused the move and the card went back. */
  returned: (item: string) => string
  /** The count beside a column's title, for screen readers. */
  count: (count: number) => string
  /** The line under a column whose `total` is larger than its `items`. */
  more: (count: number) => string
}

export interface BoardProps<T> {
  columns: BoardColumn<T>[]
  getItemId: (item: T) => string
  /** The item's name as text, for its drag handle and the announcements. */
  getItemLabel: (item: T) => string
  /** The content of a card. The Board draws the Card and its drag handle around it. */
  renderCard: (
    item: T,
    state: { columnId: string; dragging: boolean }
  ) => ReactNode
  /** Without it no card moves. Answer `false`, or reject, to put the card back. */
  onMove?: (move: BoardMove) => ChangeAnswer
  /** Replaces the "n more" line; `more` is `total` less the items shown (0 when all are). */
  renderColumnFooter?: (column: BoardColumn<T>, more: number) => ReactNode
  emptyText?: ReactNode
  canDrag?: (item: T) => boolean
  canDrop?: (item: T, columnId: string) => boolean
  labels?: Partial<BoardLabels>
  /** Name of the board, a scrolling region. Default "Board". */
  "aria-label"?: string
  className?: string
}

const LABELS: BoardLabels = {
  handle: (item) => `Move ${item}`,
  instructions:
    "Press Space to pick up the card, the arrow keys to move it, Space to drop it, and Escape to cancel.",
  pickedUp: (item, column, position, count) =>
    `Picked up ${item}. ${column}, position ${position} of ${count}.`,
  movedTo: (item, column, position, count) =>
    `${item}: ${column}, position ${position} of ${count}.`,
  dropped: (item, column, position, count) =>
    `Dropped ${item}. ${column}, position ${position} of ${count}.`,
  cancelled: (item) => `Cancelled. ${item} stays where it was.`,
  returned: (item) => `${item} could not be moved and went back.`,
  count: (count) => (count === 1 ? "1 card" : `${count} cards`),
  more: (count) => `${count} more`,
}

/** Where a card would land: its column, and its index there once it has left its old place. */
interface Place {
  columnId: string
  index: number
}
interface Drag {
  itemId: string
  by: "pointer" | "keyboard"
  /** The card's box in its column when it was picked up. */
  box: { top: number; width: number; height: number }
  /** Null while the pointer is over nothing that takes the card. */
  to: Place | null
}

const columnName = <T,>(column: BoardColumn<T>) =>
  column.label ?? (typeof column.title === "string" ? column.title : column.id)

/** The columns with one card moved. A card or a column that is no longer there changes nothing. */
function moveCard<T>(
  columns: BoardColumn<T>[],
  { itemId, toColumnId, toIndex }: BoardMove,
  getItemId: (item: T) => string
): BoardColumn<T>[] {
  const from = columns.find((c) => c.items.some((i) => getItemId(i) === itemId))
  const item = from?.items.find((i) => getItemId(i) === itemId)
  if (!from || item === undefined || !columns.some((c) => c.id === toColumnId))
    return columns
  return columns.map((column) => {
    if (column !== from && column.id !== toColumnId) return column
    const items = column.items.filter((i) => getItemId(i) !== itemId)
    if (column.id === toColumnId) items.splice(toIndex, 0, item)
    return column.total === undefined
      ? { ...column, items }
      : {
          ...column,
          items,
          total: column.total + items.length - column.items.length,
        }
  })
}

/** Columns of cards that are dragged between and inside the columns, by mouse, touch or keyboard. */
export function Board<T>({
  columns: given,
  getItemId,
  getItemLabel,
  renderCard,
  onMove,
  renderColumnFooter,
  emptyText = "No cards",
  canDrag,
  canDrop,
  labels: labelsProp,
  "aria-label": ariaLabel = "Board",
  className,
}: BoardProps<T>) {
  const labels = { ...LABELS, ...labelsProp }
  const dndId = useId()
  const helpId = useId()
  const sensors = useDragSensors()
  const root = useRef<HTMLDivElement>(null)
  const pointer = useRef<{ x: number; y: number } | null>(null)
  const refocus = useRef<string | null>(null)
  const [drag, setDrag] = useState<Drag | null>(null)
  const [spoken, setSpoken] = useState("")
  // Moves the caller has not answered yet. They are drawn over the columns as given, so the caller's data stays the
  // truth: when an answer comes its move is dropped, and the columns show whatever the caller has by then.
  const [waiting, setWaiting] = useState<BoardMove[]>([])
  const columns = waiting.reduce(
    (shown, move) => moveCard(shown, move, getItemId),
    given
  )

  const find = (itemId: string) => {
    for (const column of columns) {
      const index = column.items.findIndex((i) => getItemId(i) === itemId)
      const item = column.items[index]
      if (item !== undefined) return { item, column, index }
    }
    return undefined
  }
  const movable = (item: T, column: BoardColumn<T>) =>
    Boolean(onMove) && !column.disabled && (canDrag?.(item) ?? true)
  const takes = (item: T, column: BoardColumn<T>) =>
    !column.disabled && (canDrop?.(item, column.id) ?? true)

  const dragged = drag ? find(drag.itemId) : undefined

  /** The announcement of a place: the column's name, the position there and how many places it has. */
  const say = (
    text: BoardLabels["pickedUp"],
    held: { item: T; column: BoardColumn<T> },
    to: Place
  ) => {
    const column = columns.find((c) => c.id === to.columnId)
    if (!column) return
    const count = column.items.length + (column.id === held.column.id ? 0 : 1)
    setSpoken(
      text(getItemLabel(held.item), columnName(column), to.index + 1, count)
    )
  }

  const pickUp = (itemId: string, by: Drag["by"]) => {
    const held = find(itemId)
    if (!held || !movable(held.item, held.column)) return
    const to = { columnId: held.column.id, index: held.index }
    const card = cardElement(root.current, itemId)
    const box = {
      top: card?.offsetTop ?? 0,
      width: card?.offsetWidth ?? 0,
      height: card?.offsetHeight ?? 0,
    }
    setDrag({ itemId, by, box, to })
    say(labels.pickedUp, held, to)
  }

  const cancel = () => {
    if (!drag) return
    setDrag(null)
    if (dragged) setSpoken(labels.cancelled(getItemLabel(dragged.item)))
  }

  const drop = () => {
    if (!drag) return
    const { to } = drag
    if (!dragged || !to || !onMove) return cancel()
    setDrag(null)
    say(labels.dropped, dragged, to)
    if (to.columnId === dragged.column.id && to.index === dragged.index) return
    const move: BoardMove = {
      itemId: drag.itemId,
      fromColumnId: dragged.column.id,
      toColumnId: to.columnId,
      toIndex: to.index,
    }
    const name = getItemLabel(dragged.item)
    // The card is drawn in another column from now on, which is another element: the keyboard keeps its place.
    if (drag.by === "keyboard") refocus.current = drag.itemId
    setWaiting((all) => [...all, move])
    void wasKept(() => onMove(move)).then((kept) => {
      if (!kept) {
        setSpoken(labels.returned(name))
        if (hasFocus(root.current, move.itemId)) refocus.current = move.itemId
      }
      setWaiting((all) => all.filter((m) => m !== move))
    })
  }

  useEffect(() => {
    const itemId = refocus.current
    if (itemId === null) return
    refocus.current = null
    cardElement(root.current, itemId)
      ?.querySelector<HTMLElement>("[data-board-handle]")
      ?.focus()
  }, [waiting])

  const target = drag?.to
  // Under the pointer the card is in the overlay and the placeholder keeps its room, so the others move only as far as
  // they will when it is dropped. The keyboard leaves the card where it is, because its handle holds the focus.
  const lifted = drag?.by === "pointer" && Boolean(target)
  const targetKey = target ? `${target.columnId}\n${target.index}` : null
  const byKeyboard = drag?.by === "keyboard"
  useEffect(() => {
    if (!byKeyboard || targetKey === null) return
    // Not in jsdom.
    root.current
      ?.querySelector("[data-board-placeholder]")
      ?.scrollIntoView?.({ block: "nearest", inline: "nearest" })
  }, [byKeyboard, targetKey])

  /** The place under the pointer, read from the page as it is now (the placeholder has already moved the cards). */
  const placeAt = (
    itemId: string,
    item: T,
    x: number,
    y: number
  ): Place | null => {
    for (const element of root.current?.querySelectorAll<HTMLElement>(
      "[data-board-column]"
    ) ?? []) {
      const box = element.getBoundingClientRect()
      if (x < box.left || x > box.right || y < box.top || y > box.bottom)
        continue
      const column = columns.find((c) => c.id === element.dataset.boardColumn)
      if (!column || !takes(item, column)) return null
      let index = 0
      for (const card of element.querySelectorAll<HTMLElement>(
        "[data-board-card]"
      )) {
        if (card.dataset.boardCard === itemId) continue
        const cardBox = card.getBoundingClientRect()
        if (y > cardBox.top + cardBox.height / 2) index += 1
      }
      return { columnId: column.id, index }
    }
    return null
  }

  const onPointerMove = () => {
    const at = pointer.current
    if (!drag || drag.by !== "pointer" || !dragged || !at) return
    const to = placeAt(drag.itemId, dragged.item, at.x, at.y)
    if (to?.columnId === drag.to?.columnId && to?.index === drag.to?.index)
      return
    setDrag({ ...drag, to })
    if (to) say(labels.movedTo, dragged, to)
  }

  const onArrow = (key: string) => {
    if (!drag?.to || !dragged) return
    const { to } = drag
    const at = columns.findIndex((c) => c.id === to.columnId)
    const room = (column: BoardColumn<T>) =>
      column.id === dragged.column.id
        ? column.items.length - 1
        : column.items.length
    let next: Place = to
    if (key === "ArrowUp" || key === "ArrowDown") {
      const column = columns[at]
      // The card may rest where it started, but a column that takes no such card is not reordered either.
      if (!column || !takes(dragged.item, column)) return
      const index = to.index + (key === "ArrowUp" ? -1 : 1)
      next = { ...to, index: Math.min(Math.max(index, 0), room(column)) }
    } else {
      const step = key === "ArrowLeft" ? -1 : 1
      for (let i = at + step; columns[i]; i += step) {
        const column = columns[i]!
        const home = column.id === dragged.column.id
        if (!home && !takes(dragged.item, column)) continue
        next = {
          columnId: column.id,
          index:
            home && !takes(dragged.item, column)
              ? dragged.index
              : Math.min(to.index, room(column)),
        }
        break
      }
    }
    if (next.columnId === to.columnId && next.index === to.index) return
    setDrag({ ...drag, to: next })
    say(labels.movedTo, dragged, next)
  }

  const onHandleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (drag?.by !== "keyboard") return
    if (event.key === "Escape") {
      event.preventDefault()
      event.stopPropagation()
      cancel()
    } else if (event.key.startsWith("Arrow")) {
      event.preventDefault()
      onArrow(event.key)
    }
  }

  // Space and Enter reach a button as a click with no pointer behind it (`detail` 0), and so does a screen reader's.
  const onHandleClick = (event: MouseEvent, itemId: string) => {
    if (event.detail !== 0) return
    if (drag?.by === "keyboard" && drag.itemId === itemId) drop()
    else pickUp(itemId, "keyboard")
  }

  const collision: CollisionDetection = ({ pointerCoordinates }) => {
    pointer.current = pointerCoordinates
    return []
  }

  return (
    <DndContext
      id={dndId}
      sensors={sensors}
      collisionDetection={collision}
      accessibility={QUIET_DND}
      onDragStart={({ active }: DragStartEvent) =>
        pickUp(active.data.current?.itemId as string, "pointer")
      }
      onDragMove={onPointerMove}
      onDragEnd={drop}
      onDragCancel={cancel}
    >
      <div
        ref={root}
        data-slot="board"
        role="region"
        aria-label={ariaLabel}
        tabIndex={0}
        className={cn(
          "rounded-surface relative flex items-stretch gap-3 overflow-x-auto pb-3 outline-none focus-visible:ring-2 focus-visible:ring-ring",
          className
        )}
      >
        <span id={helpId} className="hidden">
          {labels.instructions}
        </span>
        {columns.map((column) => (
          <Column
            key={column.id}
            column={column}
            labels={labels}
            emptyText={emptyText}
            footer={renderColumnFooter}
            refuses={Boolean(
              dragged &&
              column.id !== dragged.column.id &&
              !takes(dragged.item, column)
            )}
            targeted={target?.columnId === column.id}
          >
            {cardsWithPlaceholder(
              column.items.map((item) => ({ id: getItemId(item), item })),
              dragged && target?.columnId === column.id ? target.index : null,
              drag?.itemId,
              dragged?.column.id === column.id && !lifted ? dragged.index : null
            ).map((entry) =>
              entry === "placeholder" ? (
                <li
                  key="placeholder"
                  data-board-placeholder=""
                  aria-hidden="true"
                  style={{ height: drag?.box.height || undefined }}
                  className="rounded-card bg-accent-soft min-h-10 shrink-0 border border-dashed border-accent"
                />
              ) : (
                <BoardCard
                  key={entry.id}
                  itemId={entry.id}
                  movable={movable(entry.item, column)}
                  held={drag?.itemId === entry.id}
                  pinned={
                    lifted && drag?.itemId === entry.id ? drag.box : undefined
                  }
                  handleLabel={labels.handle(getItemLabel(entry.item))}
                  helpId={helpId}
                  onHandleClick={onHandleClick}
                  onHandleKeyDown={onHandleKeyDown}
                  onHandleBlur={byKeyboard ? cancel : undefined}
                >
                  {renderCard(entry.item, {
                    columnId: column.id,
                    dragging: drag?.itemId === entry.id,
                  })}
                </BoardCard>
              )
            )}
          </Column>
        ))}
        <span role="status" aria-live="polite" className="sr-only">
          {spoken}
        </span>
      </div>
      {typeof document === "undefined" || drag?.by !== "pointer" || !dragged
        ? null
        : // In the page's body: a frosted surface around the board would otherwise be what "fixed" is measured from.
          createPortal(
            <DragOverlay dropAnimation={null}>
              <div aria-hidden="true" inert className="cursor-grabbing">
                <CardFrame handle={<GripIcon />} className="shadow-3">
                  {renderCard(dragged.item, {
                    columnId: dragged.column.id,
                    dragging: true,
                  })}
                </CardFrame>
              </div>
            </DragOverlay>,
            document.body
          )}
    </DndContext>
  )
}

const cardElement = (root: HTMLElement | null, itemId: string) =>
  [...(root?.querySelectorAll<HTMLElement>("[data-board-card]") ?? [])].find(
    (card) => card.dataset.boardCard === itemId
  )

const hasFocus = (root: HTMLElement | null, itemId: string) =>
  Boolean(cardElement(root, itemId)?.contains(document.activeElement))

/** A column's cards with the placeholder at `index`, counted without the held card. None at `heldIndex`. */
function cardsWithPlaceholder<E extends { id: string }>(
  cards: E[],
  index: number | null,
  heldId: string | undefined,
  heldIndex: number | null
): (E | "placeholder")[] {
  if (index === null || index === heldIndex) return cards
  const out: (E | "placeholder")[] = []
  let passed = 0
  for (const card of cards) {
    if (card.id !== heldId) {
      if (passed === index) out.push("placeholder")
      passed += 1
    }
    out.push(card)
  }
  if (index >= passed) out.push("placeholder")
  return out
}

function Column<T>({
  column,
  labels,
  emptyText,
  footer,
  refuses,
  targeted,
  children,
}: {
  column: BoardColumn<T>
  labels: BoardLabels
  emptyText: ReactNode
  footer: BoardProps<T>["renderColumnFooter"]
  refuses: boolean
  targeted: boolean
  children: ReactNode[]
}) {
  const count = Math.max(column.total ?? 0, column.items.length)
  const more = count - column.items.length
  const foot = footer
    ? footer(column, more)
    : more > 0
      ? labels.more(more)
      : null
  return (
    <div
      role="group"
      data-board-column={column.id}
      data-refuses={refuses || undefined}
      aria-label={columnName(column)}
      className={cn(
        "rounded-surface bg-surface-2 flex max-w-96 min-w-[280px] flex-1 basis-[280px] flex-col gap-2 p-2",
        refuses && "opacity-50",
        targeted && "ring-border-strong ring-1 ring-inset"
      )}
    >
      <div className="text-fg flex items-center justify-between gap-2 px-1 text-sm font-semibold">
        <div className="min-w-0 truncate">{column.title}</div>
        <Badge tone={column.tone ?? "neutral"}>
          <span aria-hidden="true">{count}</span>
          <span className="sr-only">{labels.count(count)}</span>
        </Badge>
      </div>
      {children.length > 0 ? (
        <ul className="relative flex flex-col gap-2">{children}</ul>
      ) : (
        <p className="text-fg-muted px-1 py-4 text-center text-sm">
          {emptyText}
        </p>
      )}
      {foot === null || foot === undefined ? null : (
        <div className="text-fg-muted px-1 text-xs">{foot}</div>
      )}
    </div>
  )
}

const GripIcon = () => <GripVertical aria-hidden className="size-4" />

function CardFrame({
  handle,
  className,
  children,
}: {
  handle: ReactNode
  className?: string
  children: ReactNode
}) {
  return (
    <Card className={className}>
      <div className="flex items-start gap-1 p-2">
        <div className="min-w-0 flex-1 p-1">{children}</div>
        {handle}
      </div>
    </Card>
  )
}

function BoardCard({
  itemId,
  movable,
  held,
  pinned,
  handleLabel,
  helpId,
  onHandleClick,
  onHandleKeyDown,
  onHandleBlur,
  children,
}: {
  itemId: string
  movable: boolean
  held: boolean
  /** Set while the overlay shows the card: out of the flow and unseen, but where it was, for dnd-kit to measure from. */
  pinned: Drag["box"] | undefined
  handleLabel: string
  helpId: string
  onHandleClick: (event: MouseEvent, itemId: string) => void
  onHandleKeyDown: (event: KeyboardEvent<HTMLElement>) => void
  onHandleBlur: (() => void) | undefined
  children: ReactNode
}) {
  // The whole card is dragged; its attributes (a button role and a tab stop) are not used, the handle is the control.
  const { setNodeRef, listeners } = useDraggable({
    id: itemId,
    data: { itemId },
    disabled: !movable,
  })
  return (
    <li
      ref={setNodeRef}
      data-board-card={itemId}
      data-held={held || undefined}
      {...(movable ? listeners : {})}
      className={cn(
        movable && "cursor-grab",
        held && "opacity-50",
        pinned && "invisible absolute"
      )}
      style={pinned}
    >
      <CardFrame
        handle={
          movable ? (
            <IconButton
              data-board-handle=""
              label={handleLabel}
              variant="ghost"
              size="xs"
              aria-describedby={helpId}
              aria-pressed={held}
              className="text-fg-muted cursor-grab outline-none focus-visible:ring-2 focus-visible:ring-ring"
              onClick={(event) => onHandleClick(event, itemId)}
              onKeyDown={onHandleKeyDown}
              onBlur={held ? onHandleBlur : undefined}
            >
              <GripIcon />
            </IconButton>
          ) : null
        }
      >
        {children}
      </CardFrame>
    </li>
  )
}
