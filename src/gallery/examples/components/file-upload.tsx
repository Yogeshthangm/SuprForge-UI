"use client"
import { useState } from "react"
import { FileUpload, type UploadItem } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

function Demo({ variant }: { variant?: "dropzone" | "slot" }) {
  const [items, setItems] = useState<UploadItem[]>([])
  return (
    <FileUpload
      label="Upload documents"
      description="PDF or image, up to 5 MB. Demo: nothing is sent."
      accept="application/pdf,image/*"
      maxSizeBytes={5_000_000}
      multiple
      {...(variant ? { variant } : {})}
      items={items}
      onFilesAccepted={(files) =>
        setItems((l) => [
          ...l,
          ...files.map((f, i) => ({
            id: `${f.name}-${l.length + i}`,
            name: f.name,
            size: f.size,
            progress: 100,
            status: "done" as const,
          })),
        ])
      }
      onRemove={(id) => setItems((l) => l.filter((x) => x.id !== id))}
    />
  )
}

const SAMPLE: UploadItem[] = [
  {
    id: "u1",
    name: "offer-letter.pdf",
    size: 183_000,
    progress: 100,
    status: "done",
  },
  {
    id: "u2",
    name: "id-proof.png",
    size: 2_400_000,
    progress: 45,
    status: "uploading",
  },
  {
    id: "u3",
    name: "resume.pdf",
    size: 9_900_000,
    status: "error",
    error: "File is larger than 5 MB",
  },
]

export function Preview() {
  return (
    <FileUpload
      label="Upload"
      onFilesAccepted={() => {}}
      items={SAMPLE.slice(0, 1)}
    />
  )
}

export function Variants() {
  return (
    <Stack>
      <Row label="Dropzone (choose files to add them)" col>
        <Demo />
      </Row>
      <Row label="Slot" col>
        <Demo variant="slot" />
      </Row>
      <Row label="Items: done, uploading and failed" col>
        <FileUpload
          label="Documents"
          onFilesAccepted={() => {}}
          items={SAMPLE}
          onRemove={() => {}}
          onRetry={() => {}}
        />
      </Row>
      <Row label="Disabled" col>
        <FileUpload label="Locked upload" onFilesAccepted={() => {}} disabled />
      </Row>
    </Stack>
  )
}
