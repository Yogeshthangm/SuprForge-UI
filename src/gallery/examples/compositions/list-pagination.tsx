"use client"
import { useState } from "react"
import { ListPagination } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

function Demo({ total, withSize }: { total: number; withSize?: boolean }) {
  const [page, setPage] = useState(1)
  const [size, setSize] = useState(10)
  return (
    <ListPagination
      page={page}
      pageSize={size}
      total={total}
      onPage={setPage}
      {...(withSize
        ? {
            pageSizeOptions: [10, 25, 50],
            onPageSizeChange: (n: number) => {
              setSize(n)
              setPage(1)
            },
          }
        : {})}
    />
  )
}

export function Preview() {
  return <Demo total={128} />
}

export function Variants() {
  return (
    <Stack>
      <Row label="128 records, 10 per page" col>
        <Demo total={128} />
      </Row>
      <Row label="With a page-size choice" col>
        <Demo total={128} withSize />
      </Row>
      <Row label="A single page" col>
        <Demo total={7} />
      </Row>
    </Stack>
  )
}
