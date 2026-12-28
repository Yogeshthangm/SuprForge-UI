"use client"
import {
  Alert,
  Button,
  DataTable,
  PageHeader,
  StatusBadge,
  Tabs,
  useConfirm,
  toast,
  type ColumnDef,
} from "@solonomous/solonomous-supr-ui"

import { DEPLOYMENTS } from "@/data/example-data"

type Deployment = (typeof DEPLOYMENTS)[number]

const when = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
  hour12: true,
  timeZone: "Asia/Kolkata",
})

const COLUMNS: ColumnDef<Deployment>[] = [
  { accessorKey: "site", header: "Site" },
  { accessorKey: "address", header: "Address" },
  {
    accessorKey: "status",
    header: "State",
    cell: ({ row }) => <StatusBadge status={row.original.status} />,
  },
  {
    accessorKey: "when",
    header: "Since",
    cell: ({ row }) => when.format(new Date(row.original.when)),
  },
  { accessorKey: "by", header: "By" },
]

const table = (place: string) => (
  <DataTable<Deployment>
    columns={COLUMNS}
    data={DEPLOYMENTS.filter((d) => d.place === place)}
    getRowId={(d) => d.id}
    caption={place}
    paginate={false}
  />
)

export function DeploymentsPage() {
  const confirm = useConfirm()
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Sites"
        description="What is live, and what waits on staging."
        actions={
          <Button
            variant="cta"
            onClick={async () => {
              if (
                await confirm({
                  title: "Put Storefront live?",
                  description: "Everyone sees the new version at once.",
                  confirmLabel: "Put live",
                })
              )
                toast.success("Storefront is live")
            }}
          >
            Put live
          </Button>
        }
      />
      <Alert tone="danger" title="Booking app did not build">
        The staging version is the one from yesterday.
      </Alert>
      <Tabs
        aria-label="Where"
        items={[
          { value: "production", label: "Production", content: table("Production") },
          { value: "staging", label: "Staging", content: table("Staging") },
        ]}
      />
    </div>
  )
}
