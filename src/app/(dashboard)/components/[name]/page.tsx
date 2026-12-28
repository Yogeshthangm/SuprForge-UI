import { notFound } from "next/navigation"

import { kitUnit } from "@/gallery/data"
import { UnitDetail } from "@/gallery/unit-detail"

export default async function Page({
  params,
}: {
  params: Promise<{ name: string }>
}) {
  const unit = kitUnit("components", (await params).name)
  if (!unit) notFound()
  return <UnitDetail kind="components" unit={unit} />
}
