const POSTER_SKELETON_COUNT = 18;

export default function AnimeCatalogLoading() {
  return (
    <div
      className="mx-auto max-w-[1720px] w-full px-4 py-8 sm:px-8 lg:px-12 bg-ink"
      role="status"
      aria-busy="true"
    >
      <span className="sr-only">Loading anime catalog…</span>

      <div className="flex flex-col gap-8 lg:flex-row lg:gap-10">
        <div className="min-w-0 flex-1">
          {/* Header */}
          <div className="mb-6" aria-hidden>
            <div className="h-8 w-52 animate-pulse rounded bg-charcoal-2 sm:h-10 sm:w-64" />
          </div>

          {/* Search & filters bar */}
          <div
            className="space-y-3 rounded-lg border border-line bg-charcoal p-4"
            aria-hidden
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
              <div className="h-10 animate-pulse rounded bg-charcoal-2 sm:col-span-2" />
              <div className="h-10 animate-pulse rounded bg-charcoal-2" />
              <div className="h-10 animate-pulse rounded bg-charcoal-2" />
              <div className="h-10 animate-pulse rounded bg-charcoal-2" />
              <div className="h-10 animate-pulse rounded bg-charcoal-2" />
            </div>
          </div>

          {/* Results summary */}
          <div className="mt-6 mb-4" aria-hidden>
            <div className="h-4 w-36 animate-pulse rounded bg-charcoal-2" />
          </div>

          {/* Responsive poster grid matching AnimeResults */}
          <div
            className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 sm:gap-4"
            aria-hidden
          >
            {Array.from({ length: POSTER_SKELETON_COUNT }).map((_, i) => (
              <div
                key={i}
                className="animate-pulse overflow-hidden rounded-lg border border-line bg-charcoal"
              >
                <div className="aspect-[3/4] bg-charcoal-2" />
                <div className="space-y-2 p-3">
                  <div className="h-3.5 w-4/5 rounded bg-charcoal-2" />
                  <div className="h-2.5 w-1/2 rounded bg-charcoal-2" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
