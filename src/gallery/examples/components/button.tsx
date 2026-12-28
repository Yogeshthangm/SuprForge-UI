"use client"
import { Plus, Settings } from "lucide-react"
import {
  Button,
  IconButton,
  type ButtonSize,
  type ButtonVariant,
} from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

const VARIANTS: ButtonVariant[] = [
  "primary",
  "secondary",
  "outline",
  "ghost",
  "soft",
  "danger",
  "danger-outline",
  "destructive-soft",
  "cta",
  "surface",
  "inverse",
  "link",
]
const SIZES: ButtonSize[] = ["xs", "sm", "md", "lg", "xl"]

export function Preview() {
  return (
    <div className="flex flex-wrap gap-2">
      <Button>Save</Button>
      <Button variant="outline">Cancel</Button>
    </div>
  )
}

export function Variants() {
  return (
    <Stack>
      <Row label="Variants">
        {VARIANTS.map((v) => (
          <Button key={v} variant={v}>
            {v}
          </Button>
        ))}
      </Row>
      <Row label="Sizes">
        {SIZES.map((s) => (
          <Button key={s} size={s}>
            {s}
          </Button>
        ))}
      </Row>
      <Row label="Shapes">
        <Button shape="pill">Pill</Button>
        <Button shape="rounded">Rounded</Button>
      </Row>
      <Row label="States">
        <Button disabled>Disabled</Button>
        <Button loading>Loading</Button>
        <Button iconEnd={<Plus className="size-4" />}>Trailing icon</Button>
      </Row>
      <Row label="Chip pressed">
        <Button variant="chip" pressed>
          Pressed
        </Button>
        <Button variant="chip" pressed={false}>
          Not pressed
        </Button>
      </Row>
      <Row label="Icon buttons">
        <IconButton label="Settings" variant="outline">
          <Settings className="size-4" />
        </IconButton>
        <IconButton label="Add" variant="primary">
          <Plus className="size-4" />
        </IconButton>
      </Row>
    </Stack>
  )
}
