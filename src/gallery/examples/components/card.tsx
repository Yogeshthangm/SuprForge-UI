"use client"
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  type CardVariant,
} from "@solonomous/solonomous-supr-ui"

import { Row, Stack } from "../../demo"

const VARIANTS: CardVariant[] = [
  "surface",
  "row",
  "dashed",
  "inset",
  "outlined",
]

export function Preview() {
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Leave balance</CardTitle>
        <CardDescription>Casual leave</CardDescription>
      </CardHeader>
      <CardContent>12 days left</CardContent>
    </Card>
  )
}

export function Variants() {
  return (
    <Stack>
      <Row label="Default card with header, content and footer" col>
        <Card className="w-80">
          <CardHeader>
            <CardTitle>Leave balance</CardTitle>
            <CardDescription>Casual leave</CardDescription>
          </CardHeader>
          <CardContent>12 days left</CardContent>
          <CardFooter>
            <Button size="sm">Request leave</Button>
          </CardFooter>
        </Card>
      </Row>
      <Row label="Variants (SuprWorks surface cards)">
        {VARIANTS.map((v) => (
          <Card key={v} variant={v} padding="md" className="w-44">
            {v}
          </Card>
        ))}
      </Row>
      <Row label="Padding">
        {(["sm", "md", "lg"] as const).map((p) => (
          <Card key={p} variant="surface" padding={p} className="w-32">
            {p}
          </Card>
        ))}
      </Row>
      <Row label="Interactive">
        <Card interactive variant="surface" padding="md" className="w-44">
          Hover me
        </Card>
      </Row>
    </Stack>
  )
}
