/** Shared loading skeleton for entity-archive pages (/studios, /creators). */
export function EntityArchiveLoading({
  label,
  cardCount = 12,
}: {
  label: string;
  cardCount?: number;
}) {
  return (
    <div
      className="mx-auto max-w-[1720px] w-full px-4 py-8 sm:px-8 lg:px-12"
      role="status"
      aria-busy="true"
    >
      <span className="sr-only">{label}</span>

      {/* Breadcrumbs skeleton */}
      <div className="mb-6 flex items-center gap-2" aria-hidden>
        <div className="h-3.5 w-14 animate-pulse rounded bg-charcoal-2" />
        <div className="h-3.5 w-3 animate-pulse rounded bg-charcoal-2" />
        <div className="h-3.5 w-20 animate-pulse rounded bg-charcoal-2" />
      </div>

      {/* SectionHeading skeleton */}
      <div className="space-y-3" aria-hidden>
        <div className="h-3 w-20 animate-pulse rounded bg-charcoal-2" />
        <div className="h-8 w-56 animate-pulse rounded bg-charcoal-2 sm:h-10 sm:w-72" />
        <div className="h-4 w-full max-w-2xl animate-pulse rounded bg-charcoal-2" />
      </div>

      {/* View mode switcher bar */}
      <div
        className="mt-8 flex flex-col items-center justify-between gap-4 border-b border-line pb-6 sm:flex-row"
        aria-hidden
      >
        <div className="h-5 w-36 animate-pulse rounded bg-charcoal-2" />
        <div className="h-9 w-56 animate-pulse rounded-lg border border-line bg-charcoal" />
      </div>

      {/* Filter bar skeleton */}
      <div
        className="mt-8 space-y-4 rounded-lg border border-line bg-charcoal p-4"
        aria-hidden
      >
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
          <div className="h-9 animate-pulse rounded-lg bg-charcoal-2 lg:col-span-5" />
          <div className="h-9 animate-pulse rounded-lg bg-charcoal-2 lg:col-span-4" />
          <div className="h-9 animate-pulse rounded-lg bg-charcoal-2 lg:col-span-3" />
        </div>
        <div className="border-t border-line/60 pt-3">
          <div className="h-3.5 w-40 animate-pulse rounded bg-charcoal-2" />
        </div>
      </div>

      {/* Entity card grid */}
      <div
        className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        aria-hidden
      >
        {Array.from({ length: cardCount }).map((_, i) => (
          <div
            key={i}
            className="flex h-40 animate-pulse flex-col justify-between rounded-lg border border-line bg-charcoal p-5"
          >
            <div className="space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="h-5 w-2/3 rounded bg-charcoal-2" />
                <div className="h-5 w-16 rounded bg-charcoal-2" />
              </div>
              <div className="h-3.5 w-1/2 rounded bg-charcoal-2" />
            </div>
            <div className="flex items-center justify-between gap-2 border-t border-line/40 pt-3">
              <div className="h-5 w-20 rounded bg-charcoal-2" />
              <div className="h-5 w-16 rounded bg-charcoal-2" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
