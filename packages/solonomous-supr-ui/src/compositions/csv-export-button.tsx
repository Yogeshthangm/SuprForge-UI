"use client"

import { Download } from "lucide-react"
import { useState, type JSX } from "react"

import { Button } from "../components/button"
import { toast } from "../components/toaster"
import { downloadCsv, toCsv, type CsvColumn } from "../lib/csv"
import { errorText } from "../lib/error-text"

/*
 * CsvExportButton: writes a list to a CSV file in the browser from the list's own pages: no export job, no file on the
 * server. From SuprOS (erp-shared/csv-export-button).
 */

/** The most pages one export reads: 200 pages of the list's default 25 rows is 5,000 rows. */
const MAX_PAGES = 200

/** Pages through `fetchPage` (from page 1 until `hasMore` is false), then downloads `<fileName>.csv` as a Blob. */
// After MAX_PAGES pages that still say hasMore it stops, downloads nothing and says so in a toast.
export function CsvExportButton<T>(props: {
  fileName: string
  columns: readonly CsvColumn<T>[]
  fetchPage: (page: number) => Promise<{ items: T[]; hasMore: boolean }>
  /** The list's filters are not worked out yet, so what an export would hold is not known. */
  disabled?: boolean
}): JSX.Element {
  const { fileName, columns, fetchPage, disabled = false } = props
  const [busy, setBusy] = useState(false)

  async function run() {
    setBusy(true)
    try {
      const rows: T[] = []
      for (let page = 1; ; page++) {
        const { items, hasMore } = await fetchPage(page)
        rows.push(...items)
        if (!hasMore) break
        if (page === MAX_PAGES) {
          toast.error(
            `The export stopped after ${MAX_PAGES} pages. Narrow the list with its filters and export again.`
          )
          return
        }
      }
      downloadCsv(fileName, toCsv(rows, columns))
    } catch (err) {
      toast.error(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Button
      type="button"
      variant="secondary"
      loading={busy}
      disabled={disabled || busy}
      onClick={() => void run()}
    >
      <Download aria-hidden className="size-4" />
      Export CSV
    </Button>
  )
}
