"use client"
import { Gallery } from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

const svg = (hue: number, label: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="400" height="300" fill="hsl(${hue} 60% 70%)"/><text x="200" y="160" font-size="28" text-anchor="middle" fill="white">${label}</text></svg>`)}`

const IMAGES = [
  {
    id: "g1",
    src: svg(20, "Diwali party"),
    alt: "Diwali party at the Bengaluru office",
    caption: "Diwali party, Bengaluru",
  },
  {
    id: "g2",
    src: svg(160, "Offsite"),
    alt: "Team offsite in Coorg",
    caption: "Offsite, Coorg",
  },
  {
    id: "g3",
    src: svg(260, "Hackathon"),
    alt: "Hackathon demo day",
    caption: "Hackathon demo day",
  },
  {
    id: "g4",
    src: svg(330, "Onboarding"),
    alt: "Onboarding day for interns",
    caption: "Intern onboarding",
  },
]

export function Preview() {
  return <Gallery aria-label="Team photos" images={IMAGES.slice(0, 2)} />
}

export function Variants() {
  return (
    <Stack>
      <Row
        label="Thumbnail grid: pick one to open the large picture with previous and next"
        col
      >
        <Gallery aria-label="Team photos" images={IMAGES} />
      </Row>
    </Stack>
  )
}
