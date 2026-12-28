// CSV text (RFC 4180) and its download in the browser. From SuprOS (erp-shared/csv-export-button), with the cell rules of
// packages/solonomous-supr-contracts/src/data-io.ts: the kit imports no other package of the workspace.

export type CsvColumn<T> = {
  key: string
  label: string
  /** Text, or a number, which a spreadsheet then reads as one (a figure below zero too). */
  value: (row: T) => string | number
}

/** Excel reads a UTF-8 file as UTF-8 only with this mark first (₹, Indian names). */
const BYTE_ORDER_MARK = "\uFEFF"

/** One field. Text that starts with =, +, -, @, a tab or a CR gets a leading ' so a spreadsheet never runs it. */
function csvCell(value: string | number): string {
  if (typeof value === "number")
    return Number.isFinite(value) ? String(value) : ""
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value
  return /[",\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe
}

const csvLine = (cells: readonly (string | number)[]) =>
  `${cells.map(csvCell).join(",")}\r\n`

/** A header line and a line per row, without a byte-order mark: `downloadCsv` adds it once. */
export function toCsv<T>(
  rows: readonly T[],
  columns: readonly CsvColumn<T>[]
): string {
  return (
    csvLine(columns.map((c) => c.label)) +
    rows.map((row) => csvLine(columns.map((c) => c.value(row)))).join("")
  )
}

/** Saves the text as `<fileName>.csv`; the page stays where it is. */
export function downloadCsv(fileName: string, text: string): void {
  const url = URL.createObjectURL(
    new Blob([BYTE_ORDER_MARK + text], { type: "text/csv;charset=utf-8" })
  )
  const link = document.createElement("a")
  link.href = url
  link.download = `${fileName}.csv`
  link.click()
  URL.revokeObjectURL(url)
}
