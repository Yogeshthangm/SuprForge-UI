import { DashboardShell } from "@/shell/dashboard-shell"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <DashboardShell>
      <div className="relative h-full overflow-auto px-8 pt-8 pb-12 max-sm:px-4 max-sm:pt-5">
        {children}
      </div>
    </DashboardShell>
  )
}
