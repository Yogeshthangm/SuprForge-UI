import { Skeleton } from "../components/skeleton"

/*
 * LoadingBlock: the place of a screen's content while it is read, as a busy status region named for what is loading.
 * From SuprOS (erp-shared/loading-block). SkeletonList is the plain list of skeleton rows without a name of its own.
 */

/** A labelled status region of skeletons while a screen's read is on its way: `rows` bars (four unless asked otherwise). */
export function LoadingBlock({
  label,
  rows = 4,
}: {
  label: string
  rows?: number
}) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label={label}
      className="flex flex-col gap-3"
    >
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} className="h-10 w-full" />
      ))}
    </div>
  )
}
