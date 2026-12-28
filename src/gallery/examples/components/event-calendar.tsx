"use client"
import { useState } from "react"
import {
  EventCalendar,
  type CalendarItem,
  type EventCalendarProps,
} from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

const TODAY = "2026-12-08"
const ITEMS: CalendarItem[] = [
  {
    id: "1",
    date: "2026-12-08",
    time: "10:00",
    title: "Call Kaveri Traders",
    tone: "warning",
  },
  { id: "2", date: "2026-12-08", title: "Pay the GST return", tone: "danger" },
  {
    id: "3",
    date: "2026-12-08",
    time: "15:30",
    title: "Interview, designer",
    tone: "info",
  },
  { id: "4", date: "2026-12-08", time: "17:00", title: "Review stock count" },
  { id: "5", date: "2026-12-08", time: "18:00", title: "Send the quotation" },
  {
    id: "6",
    date: "2026-12-15",
    endDate: "2026-12-18",
    title: "Trade fair, Surat",
    tone: "accent",
  },
  { id: "7", date: "2026-12-25", title: "Christmas", tone: "success" },
  {
    id: "8",
    date: "2026-12-22",
    title: "Closed period",
    tone: "muted",
    disabled: true,
  },
]

function Month(props: Partial<EventCalendarProps>) {
  const [month, setMonth] = useState("2026-12")
  const [last, setLast] = useState("Open an item or a day.")
  return (
    <div className="flex w-full flex-col gap-2">
      <EventCalendar
        month={month}
        onMonthChange={setMonth}
        today={TODAY}
        items={ITEMS}
        onItemClick={(item) => setLast(`Opened ${item.title}.`)}
        {...props}
      />
      <p className="text-fg-muted text-xs">{last}</p>
    </div>
  )
}

export function Preview() {
  return <Month layout="list" />
}

export function Variants() {
  return (
    <Stack>
      <Row label="Month grid; a list where there is little room" col>
        <Month />
      </Row>
      <Row label="List" col>
        <Month layout="list" aria-label="Calendar as a list" />
      </Row>
      <Row label="Loading, weeks from Sunday" col>
        <Month
          loading
          items={[]}
          weekStartsOn={0}
          aria-label="Calendar while loading"
        />
      </Row>
    </Stack>
  )
}
