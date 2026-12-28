import { TicketsBoardPage } from "@/modules/tickets-board-page"

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ new?: string }>
}) {
  return <TicketsBoardPage openNew={(await searchParams).new === "1"} />
}
